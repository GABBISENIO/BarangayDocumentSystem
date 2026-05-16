using System;
using System.Collections.Generic;
using System.Data.Entity.ModelConfiguration;
using System.Linq;
using System.Web;
using MySystem.Models.Tables;

namespace MySystem.Models.Maps
{
    public class tbl_requeststatus_map : EntityTypeConfiguration<tbl_requeststatus_model>
    {
        public tbl_requeststatus_map()
        {
            this.HasKey(t => t.status_id);

            this.ToTable("tbl_requeststatus");
            this.Property(t => t.status_id).HasColumnName("status_id").HasDatabaseGeneratedOption(System.ComponentModel.DataAnnotations.Schema.DatabaseGeneratedOption.Identity);
            this.Property(t => t.status_name).HasColumnName("status_name").HasMaxLength(50).IsRequired();
            this.Property(t => t.color_code).HasColumnName("color_code").HasMaxLength(20);
            this.Property(t => t.description).HasColumnName("description").HasMaxLength(200);
            this.Property(t => t.sort_order).HasColumnName("sort_order");
            this.Property(t => t.is_active).HasColumnName("is_active");
            this.Property(t => t.created_at).HasColumnName("created_at");
            this.Property(t => t.updated_at).HasColumnName("updated_at");
        }
    }
}