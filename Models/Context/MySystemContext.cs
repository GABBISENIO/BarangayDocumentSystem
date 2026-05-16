using System;
using System.Collections.Generic;
using System.Data.Entity;
using System.Linq;
using System.Web;
using MySystem.Models.Maps;
using MySystem.Models.Tables;


namespace MySystem.Models.Context

{
    [DbConfigurationType(typeof(MySqlConfiguration))]
    public class MySystemContext : DbContext
    {
        static MySystemContext()
        {
            Database.SetInitializer<MySystemContext>(null);
        }

        public MySystemContext() : base("barangaydocrequestdb")
        {
            this.Configuration.LazyLoadingEnabled = false;
            this.Configuration.ProxyCreationEnabled = false;
            Database.SetInitializer<MySystemContext>(null);
        }

        public virtual DbSet<tbl_user_role_history_model> tbl_user_role_history { get; set; }
        public virtual DbSet<tbl_roles_model> tbl_roles { get; set; }
        public virtual DbSet<tbl_admin_model> tbl_admin { get; set; }
        public virtual DbSet<tbl_users_model> tbl_users { get; set; }
        public virtual DbSet<tbl_requeststatus_model> tbl_requeststatus { get; set; }
        public virtual DbSet<tbl_documenttypes_model> tbl_documenttypes { get; set; }
        public virtual DbSet<tbl_documentrequest_model> tbl_documentrequest { get; set; }
        public virtual DbSet<tbl_requestprocessing_model> tbl_requestprocessing { get; set; }

        public virtual DbSet<tbl_notification_model> tbl_notification { get; set; }
        public virtual DbSet<tbl_reports_model> tbl_reports { get; set; }
        public virtual DbSet<tbl_activitylogs_model> tbl_activitylogs { get; set; }
        public virtual DbSet<tbl_dashboardstats_model> tbl_dashboardstats { get; set; }
        public virtual DbSet<tbl_login_history_model> tbl_login_history { get; set; }  // ← ADD THIS
        public virtual DbSet<tbl_resident_stats_model> tbl_resident_stats { get; set; }

        protected override void OnModelCreating(DbModelBuilder modelBuilder)
        {
            modelBuilder.HasDefaultSchema("");

            modelBuilder.Configurations.Add(new tbl_roles_map());
            modelBuilder.Configurations.Add(new tbl_admin_map());
            modelBuilder.Configurations.Add(new tbl_users_map());
            modelBuilder.Configurations.Add(new tbl_requeststatus_map());
            modelBuilder.Configurations.Add(new tbl_documenttypes_map());
            modelBuilder.Configurations.Add(new tbl_documentrequest_map());
            modelBuilder.Configurations.Add(new tbl_requestprocessing_map());
            modelBuilder.Configurations.Add(new tbl_notification_map());
            modelBuilder.Configurations.Add(new tbl_reports_map());
            modelBuilder.Configurations.Add(new tbl_activitylogs_map());
            modelBuilder.Configurations.Add(new tbl_dashboardstats_map());
            modelBuilder.Configurations.Add(new tbl_user_role_history_map());
            modelBuilder.Configurations.Add(new tbl_login_history_map());  // ← ADD THIS
            modelBuilder.Configurations.Add(new tbl_resident_stats_map());

            base.OnModelCreating(modelBuilder);
        }
    }
}