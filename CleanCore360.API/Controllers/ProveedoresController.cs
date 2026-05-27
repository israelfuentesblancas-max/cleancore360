using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using Microsoft.Data.SqlClient;
using Dapper;
using CleanCore360.API.Models;

namespace CleanCore360.API.Controllers
{
    [Authorize]
    [ApiController]
    [Route("api/[controller]")]
    public class ProveedoresController : ControllerBase
    {
        private readonly string _connectionString;

        public ProveedoresController(IConfiguration configuration)
        {
            _connectionString = configuration.GetConnectionString("DefaultConnection")!;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<Proveedor>>> Get()
        {
            using var connection = new SqlConnection(_connectionString);
            var sql = @"SELECT p.*, c.Nombre as CondicionPagoNombre 
                        FROM Proveedores p 
                        LEFT JOIN CondicionesPago c ON p.IdCondicionPago = c.Id 
                        WHERE p.Activo = 1 
                        ORDER BY p.Nombre";
            return Ok(await connection.QueryAsync<Proveedor>(sql));
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<Proveedor>> GetById(int id)
        {
            using var connection = new SqlConnection(_connectionString);
            var proveedor = await connection.QueryFirstOrDefaultAsync<Proveedor>("SELECT * FROM Proveedores WHERE Id = @Id", new { Id = id });
            if (proveedor == null) return NotFound();
            return Ok(proveedor);
        }

        [HttpPost]
        public async Task<IActionResult> Post(Proveedor proveedor)
        {
            using var connection = new SqlConnection(_connectionString);
            var sql = @"INSERT INTO Proveedores (Nombre, RFC, Contacto, Telefono, Celular, Email, Direccion, Colonia, CP, Ciudad, EstadoProv, Pais, IdCondicionPago, Activo, FechaAlta) 
                        VALUES (@Nombre, @RFC, @Contacto, @Telefono, @Celular, @Email, @Direccion, @Colonia, @CP, @Ciudad, @EstadoProv, @Pais, @IdCondicionPago, 1, GETDATE())";
            await connection.ExecuteAsync(sql, proveedor);
            return Ok();
        }
        [HttpPut("{id}")]
        public async Task<IActionResult> Put(int id, Proveedor proveedor)
        {
            if (id != proveedor.Id) return BadRequest();
            using var connection = new SqlConnection(_connectionString);
            var sql = @"UPDATE Proveedores SET 
                        Nombre = @Nombre, RFC = @RFC, Contacto = @Contacto, 
                        Telefono = @Telefono, Celular = @Celular, Email = @Email, 
                        Direccion = @Direccion, Colonia = @Colonia, CP = @CP, 
                        Ciudad = @Ciudad, EstadoProv = @EstadoProv, Pais = @Pais, 
                        IdCondicionPago = @IdCondicionPago, Activo = @Activo 
                        WHERE Id = @Id";
            await connection.ExecuteAsync(sql, proveedor);
            return NoContent();
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            using var connection = new SqlConnection(_connectionString);
            // Validar si tiene historial de costos
            var hasCosts = await connection.ExecuteScalarAsync<int>("SELECT COUNT(1) FROM ProductoCostos WHERE ProveedorId = @Id", new { Id = id });
            if (hasCosts > 0) return BadRequest("No se puede eliminar el proveedor porque tiene historial de costos asociado.");

            await connection.ExecuteAsync("DELETE FROM Proveedores WHERE Id = @Id", new { Id = id });
            return NoContent();
        }
    }
}
