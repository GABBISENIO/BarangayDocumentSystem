using System;

namespace MySystem.Models.Tables
{
    public class tbl_documentrequest_model
    {
        public int request_id { get; set; }
        public int user_id { get; set; }
        public int doc_type_id { get; set; }
        public int status_id { get; set; }
        public string purpose { get; set; }
        public DateTime date_requested { get; set; }
        public DateTime date_released { get; set; }
        public string remarks { get; set; }
        public DateTime created_at { get; set; }
        public DateTime updated_at { get; set; }

        // Navigation properties (make sure these exist if you're using joins)
        public virtual tbl_users_model User { get; set; }
        public virtual tbl_documenttypes_model DocumentType { get; set; }
        public virtual tbl_requeststatus_model Status { get; set; }
    }
}