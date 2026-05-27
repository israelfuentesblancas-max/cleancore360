namespace CleanCore360.API.Models
{
    public class CondicionPago
    {
        public int Id { get; set; }
        public string Nombre { get; set; } = string.Empty;
        public int DiasCredito { get; set; }
        public bool Activo { get; set; } = true;
    }
}
