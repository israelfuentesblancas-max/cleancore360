using System;
using System.Collections.Generic;

namespace CleanCore360.API.Models
{
    public class Cotizacion
    {
        public int Id { get; set; }
        public int? ClienteId { get; set; }
        public string? ClienteNombre { get; set; }
        public int UsuarioId { get; set; }
        public string? UsuarioNombre { get; set; }
        public string? Folio { get; set; }
        public DateTime Fecha { get; set; } = DateTime.Now;
        public decimal Descuento { get; set; }
        public decimal Total { get; set; }
        public string Status { get; set; } = "Pendiente";
        public string? Notas { get; set; }
        public List<CotizacionDetalle> Detalles { get; set; } = new();
    }

    public class CotizacionDetalle
    {
        public int Id { get; set; }
        public int CotizacionId { get; set; }
        public int ProductoId { get; set; }
        public string? SKU { get; set; }
        public string? NombreProducto { get; set; }
        public string? Imagen { get; set; }
        public int Cantidad { get; set; }
        public decimal PrecioUnitario { get; set; }
        public decimal Descuento { get; set; }
        public decimal Total { get; set; }
    }
}
