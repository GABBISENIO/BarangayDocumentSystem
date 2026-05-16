using System;
using System.Collections.Generic;
using System.Data.Entity.ModelConfiguration;
using System.Linq;
using System.Web;
using MySystem.Models.Tables;

namespace MySystem.Models.Maps
{
    public class tbl_documenttypes_map : EntityTypeConfiguration<tbl_documenttypes_model>
    {
        public tbl_documenttypes_map()
        {
            this.HasKey(t => t.doc_type_id);

            this.ToTable("tbl_documenttypes");
            this.Property(t => t.doc_type_id).HasColumnName("doc_type_id");
            this.Property(t => t.admin_id).HasColumnName("admin_id");
            this.Property(t => t.type_name).HasColumnName("type_name");
            this.Property(t => t.description).HasColumnName("description");
            this.Property(t => t.requirements).HasColumnName("requirements");
            this.Property(t => t.processing_days).HasColumnName("processing_days");
            this.Property(t => t.fee).HasColumnName("fee");
            this.Property(t => t.is_active).HasColumnName("is_active");
            this.Property(t => t.created_at).HasColumnName("created_at");
            this.Property(t => t.updated_at).HasColumnName("updated_at");
        }
    }
}