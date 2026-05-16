using MySystem.Models.Tables;
using System;
using System.Collections.Generic;
using System.Data.Entity.ModelConfiguration;
using System.Linq;
using System.Web;

namespace MySystem.Models.Maps
{
    public class tbl_activitylogs_map : EntityTypeConfiguration<tbl_activitylogs_model>
    {
        public tbl_activitylogs_map()
        {
            HasKey(i => i.log_id);
            ToTable("tbl_activitylogs");
        }
    }
}