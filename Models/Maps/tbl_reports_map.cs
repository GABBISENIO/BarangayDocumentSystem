using MySystem.Models.Tables;
using System;
using System.Collections.Generic;
using System.Data.Entity.ModelConfiguration;
using System.Linq;
using System.Web;

namespace MySystem.Models.Maps
{
    public class tbl_reports_map : EntityTypeConfiguration<tbl_reports_model>
    {
        public tbl_reports_map()
        {
            HasKey(i => i.report_id);
            ToTable("tbl_reports");
        }
    }
}