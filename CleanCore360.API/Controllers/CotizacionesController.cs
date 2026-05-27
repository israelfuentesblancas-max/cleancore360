using Microsoft.AspNetCore.Mvc;
using Microsoft.Data.SqlClient;
using Dapper;
using CleanCore360.API.Models;
using Microsoft.AspNetCore.Authorization;
using System.Security.Claims;

namespace CleanCore360.API.Controllers
{
    [Authorize]
    [ApiController]
    [Route("api/[controller]")]
    public class CotizacionesController : ControllerBase
    {
        private readonly string _connectionString;

        public CotizacionesController(IConfiguration configuration)
        {
            _connectionString = configuration.GetConnectionString("DefaultConnection")!;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<Cotizacion>>> Get()
        {
            using var connection = new SqlConnection(_connectionString);
            var sql = @"SELECT c.*, u.Nombre as UsuarioNombre, cl.Nombre as ClienteNombre
                        FROM Cotizaciones c
                        JOIN Usuarios u ON c.UsuarioId = u.Id
                        LEFT JOIN Clientes cl ON c.ClienteId = cl.Id
                        ORDER BY c.Fecha DESC";
            return Ok(await connection.QueryAsync<Cotizacion>(sql));
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<Cotizacion>> GetById(int id)
        {
            using var connection = new SqlConnection(_connectionString);
            var sql = @"SELECT c.*, u.Nombre as UsuarioNombre, cl.Nombre as ClienteNombre 
                        FROM Cotizaciones c 
                        JOIN Usuarios u ON c.UsuarioId = u.Id 
                        LEFT JOIN Clientes cl ON c.ClienteId = cl.Id
                        WHERE c.Id = @Id";
            var cotizacion = await connection.QueryFirstOrDefaultAsync<Cotizacion>(sql, new { id });
            
            if (cotizacion == null) return NotFound();

            var sqlDetalle = @"SELECT * FROM CotizacionDetalle WHERE CotizacionId = @Id";
            cotizacion.Detalles = (await connection.QueryAsync<CotizacionDetalle>(sqlDetalle, new { id })).ToList();

            return Ok(cotizacion);
        }

        [HttpPost]
        public async Task<IActionResult> Post(Cotizacion cotizacion)
        {
            var userId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? "0");
            cotizacion.UsuarioId = userId;
            cotizacion.Fecha = DateTime.Now;
            
            using var connection = new SqlConnection(_connectionString);
            await connection.OpenAsync();
            
            // Generar Folio simple: COT-YYYYMMDD-COUNT
            var count = await connection.ExecuteScalarAsync<int>("SELECT COUNT(1) FROM Cotizaciones WHERE CAST(Fecha AS DATE) = CAST(GETDATE() AS DATE)");
            cotizacion.Folio = $"COT-{DateTime.Now:yyyyMMdd}-{count + 1:D2}";

            using var transaction = connection.BeginTransaction();

            try
            {
                var sqlHeader = @"INSERT INTO Cotizaciones (UsuarioId, ClienteId, Fecha, Folio, Descuento, Total, Status, Notas) 
                                 OUTPUT INSERTED.Id
                                 VALUES (@UsuarioId, @ClienteId, @Fecha, @Folio, @Descuento, @Total, @Status, @Notas)";
                
                var id = await connection.QuerySingleAsync<int>(sqlHeader, cotizacion, transaction);

                var sqlDetalle = @"INSERT INTO CotizacionDetalle (CotizacionId, ProductoId, SKU, NombreProducto, Imagen, Cantidad, PrecioUnitario, Descuento, Total)
                                  VALUES (@CotizacionId, @ProductoId, @SKU, @NombreProducto, @Imagen, @Cantidad, @PrecioUnitario, @Descuento, @Total)";

                foreach (var item in cotizacion.Detalles)
                {
                    item.CotizacionId = id;
                    await connection.ExecuteAsync(sqlDetalle, item, transaction);
                }

                transaction.Commit();
                return Ok(new { id, folio = cotizacion.Folio });
            }
            catch (Exception ex)
            {
                transaction.Rollback();
                return BadRequest("Error al guardar la cotización: " + ex.Message);
            }
        }

        [HttpPut("{id}/status")]
        public async Task<IActionResult> UpdateStatus(int id, [FromBody] string status)
        {
            using var connection = new SqlConnection(_connectionString);
            await connection.ExecuteAsync("UPDATE Cotizaciones SET Status = @Status WHERE Id = @Id", new { Id = id, Status = status });
            return NoContent();
        }
    }
}
