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
    public class CatalogosController : ControllerBase
    {
        private readonly string _connectionString;

        public CatalogosController(IConfiguration configuration)
        {
            _connectionString = configuration.GetConnectionString("DefaultConnection")!;
        }

        [HttpGet("grupos")]
        public async Task<ActionResult<IEnumerable<Grupo>>> GetGrupos()
        {
            using var connection = new SqlConnection(_connectionString);
            return Ok(await connection.QueryAsync<Grupo>("SELECT * FROM Grupos WHERE Activo = 1"));
        }

        [HttpGet("familias/{idGrupo}")]
        public async Task<ActionResult<IEnumerable<FamiliaViewModel>>> GetFamilias(int idGrupo)
        {
            using var connection = new SqlConnection(_connectionString);
            var sql = @"SELECT f.*, g.Nombre as Grupo 
                        FROM Familias f 
                        JOIN Grupos g ON f.IdGrupo = g.Id 
                        WHERE f.Activo = 1";
            
            if (idGrupo > 0)
                sql += " AND f.IdGrupo = @IdGrupo";

            return Ok(await connection.QueryAsync<FamiliaViewModel>(sql, new { idGrupo }));
        }

        [HttpPost("grupos")]
        public async Task<IActionResult> PostGrupo(Grupo grupo)
        {
            using var connection = new SqlConnection(_connectionString);
            var sql = "INSERT INTO Grupos (Nombre, Activo, FechaAlta) VALUES (@Nombre, 1, GETDATE())";
            await connection.ExecuteAsync(sql, grupo);
            return Ok();
        }

        [HttpPost("familias")]
        public async Task<IActionResult> PostFamilia(Familia familia)
        {
            using var connection = new SqlConnection(_connectionString);
            var sql = "INSERT INTO Familias (IdGrupo, Nombre, Activo, FechaAlta) VALUES (@IdGrupo, @Nombre, 1, GETDATE())";
            await connection.ExecuteAsync(sql, familia);
            return Ok();
        }
        [HttpGet("unidades")]
        public async Task<ActionResult<IEnumerable<UnidadMedida>>> GetUnidades()
        {
            using var connection = new SqlConnection(_connectionString);
            return Ok(await connection.QueryAsync<UnidadMedida>("SELECT * FROM Unidades ORDER BY Nombre"));
        }

        [HttpPost("unidades")]
        public async Task<IActionResult> PostUnidad(UnidadMedida unidad)
        {
            using var connection = new SqlConnection(_connectionString);
            var sql = "INSERT INTO Unidades (Nombre) VALUES (@Nombre)";
            await connection.ExecuteAsync(sql, unidad);
            return Ok();
        }

        [HttpPut("unidades/{id}")]
        public async Task<IActionResult> PutUnidad(int id, UnidadMedida unidad)
        {
            if (id != unidad.Id) return BadRequest();
            using var connection = new SqlConnection(_connectionString);
            var sql = "UPDATE Unidades SET Nombre = @Nombre WHERE Id = @Id";
            await connection.ExecuteAsync(sql, unidad);
            return NoContent();
        }

        [HttpDelete("unidades/{id}")]
        public async Task<IActionResult> DeleteUnidad(int id)
        {
            using var connection = new SqlConnection(_connectionString);
            
            var unitName = await connection.ExecuteScalarAsync<string>("SELECT Nombre FROM Unidades WHERE Id = @Id", new { Id = id });
            if (unitName == null) return NotFound();

            var usageCount = await connection.ExecuteScalarAsync<int>("SELECT COUNT(1) FROM Productos WHERE Unidad = @UnidadName", new { UnidadName = unitName });
            if (usageCount > 0)
            {
                return BadRequest("No se puede eliminar la Unidad de Medida porque tiene productos asociados.");
            }

            await connection.ExecuteAsync("DELETE FROM Unidades WHERE Id = @Id", new { Id = id });
            return NoContent();
        }

        [HttpGet("condiciones")]
        public async Task<ActionResult<IEnumerable<CondicionPago>>> GetCondiciones()
        {
            using var connection = new SqlConnection(_connectionString);
            return Ok(await connection.QueryAsync<CondicionPago>("SELECT * FROM CondicionesPago ORDER BY DiasCredito"));
        }

        [HttpGet("condiciones/{id}")]
        public async Task<ActionResult<CondicionPago>> GetCondicionById(int id)
        {
            using var connection = new SqlConnection(_connectionString);
            var item = await connection.QueryFirstOrDefaultAsync<CondicionPago>("SELECT * FROM CondicionesPago WHERE Id = @Id", new { Id = id });
            if (item == null) return NotFound();
            return Ok(item);
        }

        [HttpPost("condiciones")]
        public async Task<IActionResult> PostCondicion(CondicionPago condicion)
        {
            using var connection = new SqlConnection(_connectionString);
            var sql = "INSERT INTO CondicionesPago (Nombre, DiasCredito, Activo) VALUES (@Nombre, @DiasCredito, 1)";
            await connection.ExecuteAsync(sql, condicion);
            return Ok();
        }

        [HttpPut("condiciones/{id}")]
        public async Task<IActionResult> PutCondicion(int id, CondicionPago condicion)
        {
            if (id != condicion.Id) return BadRequest();
            using var connection = new SqlConnection(_connectionString);
            var sql = "UPDATE CondicionesPago SET Nombre = @Nombre, DiasCredito = @DiasCredito, Activo = @Activo WHERE Id = @Id";
            await connection.ExecuteAsync(sql, condicion);
            return NoContent();
        }

        [HttpDelete("condiciones/{id}")]
        public async Task<IActionResult> DeleteCondicion(int id)
        {
            using var connection = new SqlConnection(_connectionString);
            // Validar si se usa en Proveedores o Clientes
            var sqlCheck = "SELECT (SELECT COUNT(1) FROM Proveedores WHERE IdCondicionPago = @Id) + (SELECT COUNT(1) FROM Clientes WHERE IdCondicionPago = @Id)";
            var usageCount = await connection.ExecuteScalarAsync<int>(sqlCheck, new { Id = id });

            if (usageCount > 0)
            {
                await connection.ExecuteAsync("UPDATE CondicionesPago SET Activo = 0 WHERE Id = @Id", new { Id = id });
                return Ok(new { message = "Esta condición está en uso. Se ha desactivado para conservar la integridad." });
            }
            else
            {
                await connection.ExecuteAsync("DELETE FROM CondicionesPago WHERE Id = @Id", new { Id = id });
                return NoContent();
            }
        }
    }
}
