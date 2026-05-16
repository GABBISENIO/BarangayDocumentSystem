using MySystem.Models.Tables;
using System;
using System.Collections.Generic;
using System.Data.Entity.ModelConfiguration;
using System.Linq;
using System.Web;

namespace MySystem.Models.Maps
{
    public class tbl_dashboardstats_map : EntityTypeConfiguration<tbl_dashboardstats_model>
    {
        public tbl_dashboardstats_map()
        {
            HasKey(i => i.stats_id);
            ToTable("tbl_dashboardstats");
        }
    }
}