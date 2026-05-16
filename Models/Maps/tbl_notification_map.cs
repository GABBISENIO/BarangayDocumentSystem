using MySystem.Models.Tables;
using System;
using System.Collections.Generic;
using System.Data.Entity.ModelConfiguration;
using System.Linq;
using System.Web;

namespace MySystem.Models.Maps
{
    public class tbl_notification_map : EntityTypeConfiguration<tbl_notification_model>
    {
        public tbl_notification_map()
        {
            HasKey(i => i.notification_id);
            ToTable("tbl_notification");
        }
    }
}