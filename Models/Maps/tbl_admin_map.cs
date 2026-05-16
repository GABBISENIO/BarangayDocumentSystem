using MySystem.Models.Tables;
using System;
using System.Collections.Generic;
using System.Data.Entity.ModelConfiguration;
using System.Linq;
using System.Web;

namespace MySystem.Models.Maps
{
    public class tbl_admin_map : EntityTypeConfiguration<tbl_admin_model>
    {
        public tbl_admin_map()
        {
            HasKey(i => i.admin_id);
            ToTable("tbl_admin");

            // Add this mapping for login_type
            this.Property(t => t.login_type).HasColumnName("login_type").HasMaxLength(20);
        }
    }
}