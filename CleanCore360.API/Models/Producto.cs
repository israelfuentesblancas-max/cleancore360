using System;

namespace CleanCore360.API.Models
{
    public class Producto
    {
        public int Id { get; set; }
        public string SKU { get; set; } = string.Empty;
        public string? CodigoBarras { get; set; }
        public string Nombre { get; set; } = string.Empty;
        public string? Descripcion { get; set; }
        public string? Presentaciones { get; set; }
        public string Unidad { get; set; } = string.Empty;
        public decimal PrecioVenta { get; set; }
        public decimal? PrecioMayoreo { get; set; }
        public decimal? PrecioDistribuidor { get; set; }
        public decimal? Costo { get; set; }
        public int? ProveedorId { get; set; }
        public string? Imagen { get; set; }
        public int? IdGrupo { get; set; }
        public int? IdFamilia { get; set; }
        public bool Activo { get; set; } = true;
        public DateTime FechaAlta { get; set; } = DateTime.Now;
    }
}
