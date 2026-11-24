namespace Locuinta.Domain.Common;

// Câmpuri comune tuturor entităților. Doar date, fără logică și fără atribute de DB.
public abstract class BaseEntity
{
    public int Id { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime? UpdatedAt { get; set; }
}
