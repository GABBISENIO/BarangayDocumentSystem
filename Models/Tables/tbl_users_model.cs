using System;
using System.Collections.Generic;
using System.Linq;
using System.Web;

namespace MySystem.Models.Tables
{
    public class tbl_users_model
    {
        public int user_id { get; set; }
        public string first_name { get; set; }
        public string last_name { get; set; }
        public string username { get; set; }
        public string password_hash { get; set; }
        public string contact { get; set; }
        public string email { get; set; }
        public int role_id { get; set; }
        public int is_verified { get; set; }
        public DateTime created_at { get; set; }
        public DateTime updated_at { get; set; }

        // Navigation properties
        public virtual tbl_roles_model Role { get; set; }
        public virtual ICollection<tbl_user_role_history_model> RoleHistory { get; set; }
    }
}