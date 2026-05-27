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
    public class ConfiguracionesController : ControllerBase
    {
        private readonly string _connectionString;

        public ConfiguracionesController(IConfiguration configuration)
        {
            _connectionString = configuration.GetConnectionString("DefaultConnection")!;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<Configuracion>>> Get()
        {
            using var connection = new SqlConnection(_connectionString);
            var sql = "SELECT * FROM Configuraciones ORDER BY Clave";
            var configs = await connection.QueryAsync<Configuracion>(sql);
            return Ok(configs);
        }

        [HttpPut]
        public async Task<IActionResult> Put([FromBody] List<Configuracion> configuraciones)
        {
            if (configuraciones == null || configuraciones.Count == 0)
                return BadRequest("No se recibieron configuraciones para actualizar.");

            using var connection = new SqlConnection(_connectionString);
            await connection.OpenAsync();
            using var transaction = await connection.BeginTransactionAsync();

            try
            {
                var sql = "UPDATE Configuraciones SET Valor = @Valor WHERE Clave = @Clave";
                foreach (var config in configuraciones)
                {
                    await connection.ExecuteAsync(sql, new { config.Valor, config.Clave }, transaction: transaction);
                }

                await transaction.CommitAsync();
                return NoContent();
            }
            catch (Exception ex)
            {
                await transaction.RollbackAsync();
                return StatusCode(500, $"Error al actualizar las configuraciones: {ex.Message}");
            }
        }
    }
}
