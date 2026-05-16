using System;
using System.Collections.Generic;
using System.Linq;
using System.Web;

namespace MySystem.Models.Tables
{
    public class tbl_activitylogs_model
    {
        public int log_id { get; set; }
        public int user_id { get; set; }
        public int admin_id { get; set; }
        public int request_id { get; set; }
        public string action { get; set; }
        public DateTime log_timestamp { get; set; }
        public string ip_address { get; set; }
        public DateTime created_at { get; set; }
        public DateTime updated_at { get; set; }
    }
}