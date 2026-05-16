using System;
using System.Collections.Generic;
using System.Linq;
using System.Web;

namespace MySystem.Models.Tables
{
    public class tbl_user_role_history_model
    {
        public int history_id { get; set; }
        public int user_id { get; set; }
        public int role_id { get; set; }
        public int? assigned_by { get; set; }
        public DateTime assigned_at { get; set; }
        public DateTime created_at { get; set; }
        public DateTime updated_at { get; set; }

        // Navigation properties
        public virtual tbl_users_model User { get; set; }
        public virtual tbl_roles_model Role { get; set; }
    }
}