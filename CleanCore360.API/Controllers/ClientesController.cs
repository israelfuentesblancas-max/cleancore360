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
    public class ClientesController : ControllerBase
    {
        private readonly string _connectionString;

        public ClientesController(IConfiguration configuration)
        {
            _connectionString = configuration.GetConnectionString("DefaultConnection")!;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<Cliente>>> Get()
        {
            using var connection = new SqlConnection(_connectionString);
            return Ok(await connection.QueryAsync<Cliente>("SELECT * FROM Clientes WHERE Activo = 1 ORDER BY Nombre"));
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<Cliente>> GetById(int id)
        {
            using var connection = new SqlConnection(_connectionString);
            var cliente = await connection.QueryFirstOrDefaultAsync<Cliente>("SELECT * FROM Clientes WHERE Id = @Id", new { Id = id });
            if (cliente == null) return NotFound();
            return Ok(cliente);
        }

        [HttpPost]
        public async Task<IActionResult> Post(Cliente cliente)
        {
            using var connection = new SqlConnection(_connectionString);
            var sql = @"INSERT INTO Clientes (Nombre, RFC, Contacto, Telefono, Email, Direccion, Activo, FechaAlta) 
                        VALUES (@Nombre, @RFC, @Contacto, @Telefono, @Email, @Direccion, 1, GETDATE())";
            await connection.ExecuteAsync(sql, cliente);
            return Ok();
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> Put(int id, Cliente cliente)
        {
            if (id != cliente.Id) return BadRequest();
            using var connection = new SqlConnection(_connectionString);
            var sql = @"UPDATE Clientes SET 
                        Nombre = @Nombre, RFC = @RFC, Contacto = @Contacto, 
                        Telefono = @Telefono, Email = @Email, Direccion = @Direccion, 
                        Activo = @Activo 
                        WHERE Id = @Id";
            await connection.ExecuteAsync(sql, cliente);
            return NoContent();
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            using var connection = new SqlConnection(_connectionString);
            
            // Validar si tiene cotizaciones
            var hasDocs = await connection.ExecuteScalarAsync<int>("SELECT COUNT(1) FROM Cotizaciones WHERE ClienteId = @Id", new { Id = id });
            
            if (hasDocs > 0)
            {
                // Si tiene documentos, solo desactivar (Soft Delete)
                await connection.ExecuteAsync("UPDATE Clientes SET Activo = 0 WHERE Id = @Id", new { Id = id });
                return Ok(new { message = "El cliente tiene documentos asociados. Se ha desactivado en lugar de eliminarlo físicamente." });
            }
            else
            {
                // Si no tiene nada, eliminar físicamente
                await connection.ExecuteAsync("DELETE FROM Clientes WHERE Id = @Id", new { Id = id });
                return NoContent();
            }
        }
    }
}
