using System;

namespace CleanCore360.API.Models
{
    public class Proveedor
    {
        public int Id { get; set; }
        public string Nombre { get; set; } = string.Empty;
        public string? RFC { get; set; }
        public string? Contacto { get; set; }
        public string? Telefono { get; set; }
        public string? Celular { get; set; }
        public string? Email { get; set; }
        public string? Direccion { get; set; }
        public string? Colonia { get; set; }
        public string? CP { get; set; }
        public string? Ciudad { get; set; }
        public string? EstadoProv { get; set; }
        public string? Pais { get; set; }
        public bool Activo { get; set; } = true;
        public DateTime FechaAlta { get; set; } = DateTime.Now;
        public int? IdCondicionPago { get; set; }
        public string? CondicionPagoNombre { get; set; }
    }

    public class ProductoCosto
    {
        public int Id { get; set; }
        public int ProductoId { get; set; }
        public int ProveedorId { get; set; }
        public string? ProveedorNombre { get; set; }
        public decimal Costo { get; set; }
        public DateTime Fecha { get; set; } = DateTime.Now;
        public string? Notas { get; set; }
        public bool Activo { get; set; } = true;
        public int? UsuarioId { get; set; }
        public string? UsuarioNombre { get; set; }
    }
}
