using MySystem.Models.Tables;
using System.Data.Entity.ModelConfiguration;

public class tbl_documentrequest_map : EntityTypeConfiguration<tbl_documentrequest_model>
{
    public tbl_documentrequest_map()
    {
        this.ToTable("tbl_documentrequest");
        this.HasKey(t => t.request_id);

        this.Property(t => t.request_id).HasColumnName("request_id");
        this.Property(t => t.user_id).HasColumnName("user_id");
        this.Property(t => t.doc_type_id).HasColumnName("doc_type_id");
        this.Property(t => t.status_id).HasColumnName("status_id");
        this.Property(t => t.purpose).HasColumnName("purpose");
        this.Property(t => t.date_requested).HasColumnName("date_requested");
        this.Property(t => t.date_released).HasColumnName("date_released");
        this.Property(t => t.remarks).HasColumnName("remarks");
        this.Property(t => t.created_at).HasColumnName("created_at");
        this.Property(t => t.updated_at).HasColumnName("updated_at");

        // Configure relationships
        this.HasRequired(t => t.User)
            .WithMany()
            .HasForeignKey(t => t.user_id);

        this.HasRequired(t => t.DocumentType)
            .WithMany()
            .HasForeignKey(t => t.doc_type_id);

        this.HasRequired(t => t.Status)
            .WithMany()
            .HasForeignKey(t => t.status_id);
    }
}