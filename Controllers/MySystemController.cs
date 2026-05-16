using MySystem.Models;
using MySystem.Models.Context;
using MySystem.Models.Tables;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Web.Mvc;
using System.Web.Security;

namespace MySystem.Controllers
{
    public class MySystemController : Controller
    {
        public ActionResult AdminUsers()
        {
            return View();
        }

        public ActionResult MySystemRegistration()
        {
            return View();
        }

        public ActionResult LoginPage()
        {
            return View();
        }

        public ActionResult MySystemDashboard()
        {
            return View();
        }

        public ActionResult MySystemTable()
        {
            return View();
        }

        public ActionResult AdminDashboard()
        {
            return View();
        }

        public ActionResult AdminDocumentManagement()
        {
            return View();
        }

        public ActionResult AdminProcessingTracking()
        {
            return View();
        }

        public ActionResult AdminReports()
        {
            return View();
        }

        public ActionResult AdminNotifications()
        {
            return View();
        }

        public ActionResult UserRequestDocument()
        {
            return View();
        }

        public ActionResult UserTrackStatus()
        {
            return View();
        }

        public ActionResult UserHistory()
        {
            return View();
        }

        public ActionResult UserProfile()
        {
            return View();
        }

        public string Upsert(string FName, string LName, string UName, string Password, string PhoneNumber, string Email, string Address)
        {
            try
            {
                using (var connect = new MySystemContext())
                {
                    var existingUsername = connect.tbl_users.FirstOrDefault(u => u.username == UName);
                    if (existingUsername != null) return "Username already exists. Please choose a different username.";

                    var existingEmail = connect.tbl_users.FirstOrDefault(u => u.email == Email);
                    if (existingEmail != null) return "This email is already registered. Please use a different email or log in.";

                    var userData = new tbl_users_model
                    {
                        first_name = FName,
                        last_name = LName,
                        username = UName,
                        password_hash = BCrypt.Net.BCrypt.HashPassword(Password),
                        contact = PhoneNumber,
                        email = Email,
                        role_id = 4,
                        is_verified = 1,
                        created_at = DateTime.Now,
                        updated_at = DateTime.Now
                    };
                    connect.tbl_users.Add(userData);
                    connect.SaveChanges();

                    connect.tbl_resident_stats.Add(new tbl_resident_stats_model
                    {
                        user_id = userData.user_id,
                        total_requests = 0,
                        pending_count = 0,
                        completed_count = 0,
                        rejected_count = 0,
                        last_updated = DateTime.Now,
                        stats_date = DateTime.Now,
                        created_at = DateTime.Now,
                        updated_at = DateTime.Now
                    });
                    connect.SaveChanges();

                    var loginData = new tbl_login_history_model
                    {
                        username = UName,
                        role_name = "Resident",
                        login_time = DateTime.Now,
                        created_at = DateTime.Now
                    };
                    connect.tbl_login_history.Add(loginData);
                    connect.SaveChanges();

                    var dashStats = connect.tbl_dashboardstats.FirstOrDefault(s => s.admin_id == 21);
                    if (dashStats != null)
                    {
                        dashStats.residents_count = connect.tbl_resident_stats.Count();
                        dashStats.updated_at = DateTime.Now;
                        connect.SaveChanges();
                    }

                    return "Success";
                }
            }
            catch (Exception ex)
            {
                throw new ArgumentException(ex.Message);
            }
        }

        [HttpPost]
        public string Login(string Email, string Password)
        {
            try
            {
                using (var connect = new MySystemContext())
                {
                    bool isEmail = Email.Contains("@");
                    string hash = "", firstName = "", lastName = "", username = "", email = "";
                    int roleId = 0, userId = 0, adminId = 0;

                    var userRecord = isEmail
                        ? connect.tbl_users.FirstOrDefault(u => u.email == Email)
                        : connect.tbl_users.FirstOrDefault(u => u.username == Email);

                    bool foundInUsers = userRecord != null;
                    if (foundInUsers)
                    {
                        hash = userRecord.password_hash;
                        firstName = userRecord.first_name;
                        lastName = userRecord.last_name;
                        roleId = userRecord.role_id;
                        userId = userRecord.user_id;
                        username = userRecord.username;
                        email = userRecord.email;
                    }
                    else
                    {
                        var adminRecord = isEmail
                            ? connect.tbl_admin.FirstOrDefault(a => a.email == Email)
                            : connect.tbl_admin.FirstOrDefault(a => a.username == Email);

                        if (adminRecord == null) return "Invalid Username/Email or Password";

                        hash = adminRecord.password_hash;
                        firstName = adminRecord.first_name;
                        lastName = adminRecord.last_name;
                        roleId = adminRecord.role_id;
                        username = adminRecord.username;
                        email = adminRecord.email;

                        var existingUser = connect.tbl_users.FirstOrDefault(u => u.email == email);
                        if (existingUser == null)
                        {
                            var syncData = new tbl_users_model
                            {
                                first_name = firstName,
                                last_name = lastName,
                                username = username,
                                password_hash = hash,
                                contact = "",
                                email = email,
                                role_id = roleId,
                                is_verified = 1,
                                created_at = DateTime.Now,
                                updated_at = DateTime.Now
                            };
                            connect.tbl_users.Add(syncData);
                            connect.SaveChanges();
                            userId = syncData.user_id;
                        }
                        else userId = existingUser.user_id;
                    }

                    if (!BCrypt.Net.BCrypt.Verify(Password, hash)) return "Invalid Password";

                    string roleName = roleId == 1 ? "Admin" : roleId == 2 ? "Staff" : roleId == 3 ? "Secretary" : "Resident";

                    if (roleId == 1 || roleId == 2 || roleId == 3)
                    {
                        var adminRecord = connect.tbl_admin.FirstOrDefault(a => a.username == username);
                        if (adminRecord != null)
                        {
                            adminRecord.last_login = DateTime.Now;
                            adminRecord.updated_at = DateTime.Now;
                            connect.SaveChanges();
                            adminId = adminRecord.admin_id;
                        }
                        else
                        {
                            var newAdmin = new tbl_admin_model
                            {
                                role_id = roleId,
                                is_active = 1,
                                first_name = firstName,
                                last_name = lastName,
                                username = username,
                                password_hash = hash,
                                email = email,
                                contact_number = "",
                                created_at = DateTime.Now,
                                updated_at = DateTime.Now,
                                last_login = DateTime.Now,
                                login_type = "login"
                            };
                            connect.tbl_admin.Add(newAdmin);
                            connect.SaveChanges();
                            adminId = newAdmin.admin_id;
                        }
                    }

                    var loginData = new tbl_login_history_model
                    {
                        username = username,
                        role_name = roleName,
                        login_time = DateTime.Now,
                        created_at = DateTime.Now
                    };
                    connect.tbl_login_history.Add(loginData);
                    connect.SaveChanges();

                    return "Success|" + roleId + "|" + userId + "|" + adminId + "|" + firstName + "|" + lastName;
                }
            }
            catch (Exception ex)
            {
                throw new ArgumentException(ex.Message);
            }
        }

        [HttpPost]
        public string ChangeUserRole(int UserId, int NewRoleId, int AdminId)
        {
            try
            {
                using (var connect = new MySystemContext())
                {
                    var userRecord = connect.tbl_users.FirstOrDefault(u => u.user_id == UserId);
                    if (userRecord == null) return "User not found";

                    userRecord.role_id = NewRoleId;
                    userRecord.updated_at = DateTime.Now;
                    connect.SaveChanges();

                    if (NewRoleId == 1 || NewRoleId == 2 || NewRoleId == 3)
                    {
                        var adminRecord = connect.tbl_admin.FirstOrDefault(a => a.username == userRecord.username);
                        if (adminRecord == null)
                        {
                            var newAdmin = new tbl_admin_model
                            {
                                role_id = NewRoleId,
                                is_active = 1,
                                first_name = userRecord.first_name,
                                last_name = userRecord.last_name,
                                username = userRecord.username,
                                password_hash = userRecord.password_hash,
                                email = userRecord.email,
                                contact_number = userRecord.contact ?? "",
                                created_at = DateTime.Now,
                                updated_at = DateTime.Now,
                                login_type = "role_change"
                            };
                        }
                        else
                        {
                            adminRecord.role_id = NewRoleId;
                            adminRecord.updated_at = DateTime.Now;
                        }
                        connect.SaveChanges();
                    }

                    return "Success";
                }
            }
            catch (Exception ex)
            {
                throw new ArgumentException(ex.Message);
            }
        }

        public JsonResult GetAllUsersWithRoles()
        {
            try
            {
                using (var connect = new MySystemContext())
                {
                    var usersData = (from u in connect.tbl_users
                                     join r in connect.tbl_roles on u.role_id equals r.role_id
                                     select new
                                     {
                                         user_id = u.user_id,
                                         username = u.username,
                                         first_name = u.first_name,
                                         last_name = u.last_name,
                                         email = u.email,
                                         created_at = u.created_at,
                                         role_id = u.role_id,
                                         role_name = r.role_name,
                                         role_description = r.role_description
                                     }).ToList();

                    return Json(new { success = true, data = usersData }, JsonRequestBehavior.AllowGet);
                }
            }
            catch (Exception ex)
            {
                throw new ArgumentException(ex.Message);
            }
        }

        public JsonResult GetDocumentTypes()
        {
            try
            {
                using (var connect = new MySystemContext())
                {
                    var documentTypesData = (from d in connect.tbl_documenttypes
                                             where d.is_active == 1
                                             select new
                                             {
                                                 doc_type_id = d.doc_type_id,
                                                 type_name = d.type_name,
                                                 description = d.description,
                                                 requirements = d.requirements,
                                                 processing_days = d.processing_days,
                                                 fee = d.fee
                                             }).ToList();

                    return Json(new { success = true, data = documentTypesData }, JsonRequestBehavior.AllowGet);
                }
            }
            catch (Exception ex)
            {
                throw new ArgumentException(ex.Message);
            }
        }

        public string AddDocumentType(int AdminId, string TypeName, string Description, string Requirements, string ProcessingDays, string Fee)
        {
            try
            {
                using (var connect = new MySystemContext())
                {
                    var docTypeData = new tbl_documenttypes_model
                    {
                        admin_id = AdminId,
                        type_name = TypeName,
                        description = Description ?? "",
                        requirements = Requirements ?? "",
                        processing_days = ProcessingDays,
                        fee = Fee,
                        is_active = 1,
                        created_at = DateTime.Now,
                        updated_at = DateTime.Now
                    };
                    connect.tbl_documenttypes.Add(docTypeData);
                    connect.SaveChanges();

                    return "Success";
                }
            }
            catch (Exception ex)
            {
                throw new ArgumentException(ex.Message);
            }
        }

        [HttpPost]
        public ActionResult DeleteDocumentType(int DocTypeId)
        {
            try
            {
                using (var connect = new MySystemContext())
                {
                    var docType = connect.tbl_documenttypes.FirstOrDefault(d => d.doc_type_id == DocTypeId);
                    if (docType == null) return Json(new { success = false, message = "Document type not found" });

                    connect.tbl_documenttypes.Remove(docType);
                    connect.SaveChanges();

                    return Json(new { success = true, message = "Document type deleted successfully" });
                }
            }
            catch (Exception ex)
            {
                throw new ArgumentException(ex.Message);
            }
        }

        [HttpPost]
        public string SubmitDocumentRequest(int UserId, int DocTypeId, string Purpose)
        {
            try
            {
                using (var connect = new MySystemContext())
                {
                    var requestData = new tbl_documentrequest_model
                    {
                        user_id = UserId,
                        doc_type_id = DocTypeId,
                        status_id = 1,
                        purpose = Purpose,
                        date_requested = DateTime.Now,
                        date_released = DateTime.Now,
                        remarks = "",
                        created_at = DateTime.Now,
                        updated_at = DateTime.Now
                    };
                    connect.tbl_documentrequest.Add(requestData);
                    connect.SaveChanges();

                    var userQuery = connect.tbl_documentrequest.Where(r => r.user_id == UserId);
                    int uTotal = userQuery.Count();
                    int uPending = userQuery.Count(r => r.status_id == 1);
                    int uCompleted = userQuery.Count(r => r.status_id == 3);
                    int uRejected = userQuery.Count(r => r.status_id == 4);

                    var userStats = connect.tbl_resident_stats.FirstOrDefault(s => s.user_id == UserId);
                    if (userStats != null)
                    {
                        userStats.total_requests = uTotal;
                        userStats.pending_count = uPending;
                        userStats.completed_count = uCompleted;
                        userStats.rejected_count = uRejected;
                        userStats.last_updated = DateTime.Now;
                        userStats.updated_at = DateTime.Now;
                    }
                    else
                    {
                        connect.tbl_resident_stats.Add(new tbl_resident_stats_model
                        {
                            user_id = UserId,
                            total_requests = uTotal,
                            pending_count = uPending,
                            completed_count = uCompleted,
                            rejected_count = uRejected,
                            last_updated = DateTime.Now,
                            stats_date = DateTime.Now,
                            created_at = DateTime.Now,
                            updated_at = DateTime.Now
                        });
                    }
                    connect.SaveChanges();

                    var allQuery = connect.tbl_documentrequest.AsQueryable();
                    int aTotal = allQuery.Count();
                    int aPending = allQuery.Count(r => r.status_id == 1);
                    int aCompleted = allQuery.Count(r => r.status_id == 3);
                    int aRejected = allQuery.Count(r => r.status_id == 4);

                    var adminStats = connect.tbl_dashboardstats.FirstOrDefault(s => s.admin_id == 21);
                    if (adminStats != null)
                    {
                        adminStats.total_requests = aTotal;
                        adminStats.pending_count = aPending;
                        adminStats.completed_count = aCompleted;
                        adminStats.rejected_count = aRejected;
                        adminStats.last_updated = DateTime.Now;
                        adminStats.updated_at = DateTime.Now;
                    }
                    else
                    {
                        connect.tbl_dashboardstats.Add(new tbl_dashboardstats_model
                        {
                            admin_id = 21,
                            total_requests = aTotal,
                            pending_count = aPending,
                            completed_count = aCompleted,
                            rejected_count = aRejected,
                            last_updated = DateTime.Now,
                            stats_date = DateTime.Now,
                            created_at = DateTime.Now,
                            updated_at = DateTime.Now
                        });
                    }
                    connect.SaveChanges();

                    return "Success";
                }
            }
            catch (Exception ex)
            {
                throw new ArgumentException(ex.Message);
            }
        }

        public JsonResult GetUserRequests(int UserId)
        {
            try
            {
                using (var connect = new MySystemContext())
                {
                    var userRequestsData = (from r in connect.tbl_documentrequest
                                            where r.user_id == UserId
                                            join dt in connect.tbl_documenttypes on r.doc_type_id equals dt.doc_type_id into dtGroup
                                            from dt in dtGroup.DefaultIfEmpty()
                                            join rs in connect.tbl_requeststatus on r.status_id equals rs.status_id into rsGroup
                                            from rs in rsGroup.DefaultIfEmpty()
                                            orderby r.date_requested descending
                                            select new
                                            {
                                                request_id = r.request_id,
                                                purpose = r.purpose ?? "",
                                                date_requested = r.date_requested,
                                                date_released = r.date_released,
                                                remarks = r.remarks ?? "",
                                                status_id = r.status_id,
                                                type_name = dt != null ? dt.type_name ?? "Unknown" : "Unknown",
                                                status_name = rs != null ? rs.status_name ?? "Pending" : "Pending",
                                                color_code = rs != null ? rs.color_code ?? "#f59e0b" : "#f59e0b",
                                                processing_days = dt != null ? dt.processing_days ?? "0" : "0"
                                            }).ToList()
                                            .Select(r => new
                                            {
                                                r.request_id,
                                                r.purpose,
                                                date_requested = r.date_requested.ToString("yyyy-MM-dd HH:mm:ss"),
                                                date_released = r.date_released.ToString("yyyy-MM-dd HH:mm:ss"),
                                                r.remarks,
                                                r.status_id,
                                                r.type_name,
                                                r.status_name,
                                                r.color_code,
                                                r.processing_days
                                            }).ToList();

                    return Json(new { success = true, data = userRequestsData }, JsonRequestBehavior.AllowGet);
                }
            }
            catch (Exception ex)
            {
                throw new ArgumentException(ex.Message);
            }
        }

        public JsonResult GetAllRequests()
        {
            try
            {
                using (var connect = new MySystemContext())
                {
                    var allRequestsData = (from r in connect.tbl_documentrequest
                                           join u in connect.tbl_users on r.user_id equals u.user_id into uGroup
                                           from u in uGroup.DefaultIfEmpty()
                                           join dt in connect.tbl_documenttypes on r.doc_type_id equals dt.doc_type_id into dtGroup
                                           from dt in dtGroup.DefaultIfEmpty()
                                           join rs in connect.tbl_requeststatus on r.status_id equals rs.status_id into rsGroup
                                           from rs in rsGroup.DefaultIfEmpty()
                                           orderby r.date_requested descending
                                           select new
                                           {
                                               request_id = r.request_id,
                                               purpose = r.purpose ?? "",
                                               date_requested = r.date_requested,
                                               remarks = r.remarks ?? "",
                                               status_id = r.status_id,
                                               user_id = r.user_id,
                                               full_name = u != null ? u.first_name + " " + u.last_name : "Unknown",
                                               username = u != null ? u.username ?? "unknown" : "unknown",
                                               type_name = dt != null ? dt.type_name ?? "Unknown Document" : "Unknown Document",
                                               status_name = rs != null ? rs.status_name ?? "Pending" : "Pending",
                                               color_code = rs != null ? rs.color_code ?? "#f59e0b" : "#f59e0b"
                                           }).ToList()
                                           .Select(r => new
                                           {
                                               r.request_id,
                                               r.purpose,
                                               date_requested = r.date_requested.ToString("yyyy-MM-dd HH:mm:ss"),
                                               r.remarks,
                                               r.status_id,
                                               r.user_id,
                                               r.full_name,
                                               r.username,
                                               r.type_name,
                                               r.status_name,
                                               r.color_code
                                           }).ToList();

                    return Json(new { success = true, data = allRequestsData }, JsonRequestBehavior.AllowGet);
                }
            }
            catch (Exception ex)
            {
                throw new ArgumentException(ex.Message);
            }
        }

        public string UpdateRequestStatus(int RequestId, int StatusId, string Remarks, int AdminId)
        {
            try
            {
                using (var connect = new MySystemContext())
                {
                    DateTime now = DateTime.Now;

                    var requestRecord = connect.tbl_documentrequest.FirstOrDefault(r => r.request_id == RequestId);
                    if (requestRecord == null) return "Request not found";
                    int userId = requestRecord.user_id;

                    requestRecord.status_id = StatusId;
                    requestRecord.remarks = Remarks ?? "";
                    requestRecord.updated_at = now;
                    if (StatusId == 3) requestRecord.date_released = now;
                    connect.SaveChanges();

                    var allQuery = connect.tbl_documentrequest.AsQueryable();
                    int aTotal = allQuery.Count();
                    int aPending = allQuery.Count(r => r.status_id == 1);
                    int aCompleted = allQuery.Count(r => r.status_id == 3);
                    int aRejected = allQuery.Count(r => r.status_id == 4);

                    var adminStats = connect.tbl_dashboardstats.FirstOrDefault(s => s.admin_id == 21);
                    if (adminStats != null)
                    {
                        adminStats.total_requests = aTotal;
                        adminStats.pending_count = aPending;
                        adminStats.completed_count = aCompleted;
                        adminStats.rejected_count = aRejected;
                        adminStats.last_updated = now;
                        adminStats.updated_at = now;
                    }
                    else
                    {
                        connect.tbl_dashboardstats.Add(new tbl_dashboardstats_model
                        {
                            admin_id = 21,
                            total_requests = aTotal,
                            pending_count = aPending,
                            completed_count = aCompleted,
                            rejected_count = aRejected,
                            last_updated = now,
                            stats_date = now,
                            created_at = now,
                            updated_at = now
                        });
                    }
                    connect.SaveChanges();

                    var userQuery = connect.tbl_documentrequest.Where(r => r.user_id == userId);
                    int uTotal = userQuery.Count();
                    int uPending = userQuery.Count(r => r.status_id == 1);
                    int uCompleted = userQuery.Count(r => r.status_id == 3);
                    int uRejected = userQuery.Count(r => r.status_id == 4);

                    var userStats = connect.tbl_resident_stats.FirstOrDefault(s => s.user_id == userId);
                    if (userStats != null)
                    {
                        userStats.total_requests = uTotal;
                        userStats.pending_count = uPending;
                        userStats.completed_count = uCompleted;
                        userStats.rejected_count = uRejected;
                        userStats.last_updated = now;
                        userStats.updated_at = now;
                    }
                    else
                    {
                        connect.tbl_resident_stats.Add(new tbl_resident_stats_model
                        {
                            user_id = userId,
                            total_requests = uTotal,
                            pending_count = uPending,
                            completed_count = uCompleted,
                            rejected_count = uRejected,
                            last_updated = now,
                            stats_date = now,
                            created_at = now,
                            updated_at = now
                        });
                    }
                    connect.SaveChanges();

                    var statusRecord = connect.tbl_requeststatus.FirstOrDefault(rs => rs.status_id == StatusId);
                    string statusName = statusRecord?.status_name ?? "Updated";

                    var processingData = new tbl_requestprocessing_model
                    {
                        user_id = userId,
                        admin_id = AdminId,
                        status_id = StatusId,
                        action_taken = "Status updated to: " + statusName,
                        notes = Remarks ?? "",
                        processed_at = now,
                        created_at = now,
                        updated_at = now
                    };
                    connect.tbl_requestprocessing.Add(processingData);

                    string remarkText = string.IsNullOrEmpty(Remarks) ? "" : " Remarks: " + Remarks;

                    var notifData = new tbl_notification_model
                    {
                        request_id = RequestId,
                        user_id = userId,
                        admin_id = AdminId,
                        title = "Request Status Updated",
                        message = "Your document request #" + RequestId + " is now: " + statusName + "." + remarkText,
                        is_read = 0,
                        sent_at = now,
                        read_at = now,
                        created_at = now,
                        updated_at = now
                    };
                    connect.tbl_notification.Add(notifData);

                    var logData = new tbl_activitylogs_model
                    {
                        user_id = userId,
                        admin_id = AdminId,
                        request_id = RequestId,
                        action = "Status updated to: " + statusName,
                        log_timestamp = now,
                        ip_address = Request.UserHostAddress ?? "unknown",
                        created_at = now,
                        updated_at = now
                    };
                    connect.tbl_activitylogs.Add(logData);
                    connect.SaveChanges();

                    var adminIdStats = connect.tbl_dashboardstats.FirstOrDefault(s => s.admin_id == AdminId);
                    if (adminIdStats != null)
                    {
                        adminIdStats.total_requests = aTotal;
                        adminIdStats.pending_count = aPending;
                        adminIdStats.completed_count = aCompleted;
                        adminIdStats.rejected_count = aRejected;
                        adminIdStats.last_updated = now;
                        adminIdStats.updated_at = now;
                        connect.SaveChanges();
                    }

                    return "Success";
                }
            }
            catch (Exception ex)
            {
                throw new ArgumentException(ex.Message);
            }
        }

        public string DeleteRequest(int RequestId)
        {
            try
            {
                using (var connect = new MySystemContext())
                {
                    var requestRecord = connect.tbl_documentrequest.FirstOrDefault(r => r.request_id == RequestId);
                    if (requestRecord == null) return "Request not found";
                    int userId = requestRecord.user_id;

                    var notifications = connect.tbl_notification.Where(n => n.request_id == RequestId).ToList();
                    connect.tbl_notification.RemoveRange(notifications);

                    var logs = connect.tbl_activitylogs.Where(l => l.request_id == RequestId).ToList();
                    connect.tbl_activitylogs.RemoveRange(logs);

                    connect.tbl_documentrequest.Remove(requestRecord);
                    connect.SaveChanges();

                    var allQuery = connect.tbl_documentrequest.AsQueryable();
                    int aTotal = allQuery.Count();
                    int aPending = allQuery.Count(r => r.status_id == 1);
                    int aCompleted = allQuery.Count(r => r.status_id == 3);
                    int aRejected = allQuery.Count(r => r.status_id == 4);

                    var adminStats = connect.tbl_dashboardstats.FirstOrDefault(s => s.admin_id == 21);
                    if (adminStats != null)
                    {
                        adminStats.total_requests = aTotal;
                        adminStats.pending_count = aPending;
                        adminStats.completed_count = aCompleted;
                        adminStats.rejected_count = aRejected;
                        adminStats.last_updated = DateTime.Now;
                        adminStats.updated_at = DateTime.Now;
                        connect.SaveChanges();
                    }

                    var userQuery = connect.tbl_documentrequest.Where(r => r.user_id == userId);
                    int uTotal = userQuery.Count();
                    int uPending = userQuery.Count(r => r.status_id == 1);
                    int uCompleted = userQuery.Count(r => r.status_id == 3);
                    int uRejected = userQuery.Count(r => r.status_id == 4);

                    var userStats = connect.tbl_resident_stats.FirstOrDefault(s => s.user_id == userId);
                    if (userStats != null)
                    {
                        userStats.total_requests = uTotal;
                        userStats.pending_count = uPending;
                        userStats.completed_count = uCompleted;
                        userStats.rejected_count = uRejected;
                        userStats.last_updated = DateTime.Now;
                        userStats.updated_at = DateTime.Now;
                        connect.SaveChanges();
                    }

                    return "Success";
                }
            }
            catch (Exception ex)
            {
                throw new ArgumentException(ex.Message);
            }
        }

        public string ApproveRequest(int RequestId, int AdminId)
        {
            return UpdateRequestStatus(RequestId, 3, "Request approved by admin.", AdminId);
        }

        public JsonResult GetDashboardStats()
        {
            try
            {
                using (var connect = new MySystemContext())
                {
                    var stats = connect.tbl_dashboardstats.FirstOrDefault(s => s.admin_id == 21);

                    int total = stats != null ? stats.total_requests : 0;
                    int pending = stats != null ? stats.pending_count : 0;
                    int completed = stats != null ? stats.completed_count : 0;
                    int rejected = stats != null ? stats.rejected_count : 0;
                    int residents = stats != null ? stats.residents_count : connect.tbl_users.Count(u => u.role_id == 4);

                    return Json(new
                    {
                        success = true,
                        data = new
                        {
                            total = total,
                            pending = pending,
                            completed = completed,
                            rejected = rejected,
                            residents = residents
                        }
                    }, JsonRequestBehavior.AllowGet);
                }
            }
            catch (Exception ex)
            {
                throw new ArgumentException(ex.Message);
            }
        }

        public JsonResult GetUserDashboardStats(int UserId)
        {
            try
            {
                using (var connect = new MySystemContext())
                {
                    var userStats = connect.tbl_resident_stats.FirstOrDefault(s => s.user_id == UserId);

                    int total = userStats != null ? userStats.total_requests : 0;
                    int pending = userStats != null ? userStats.pending_count : 0;
                    int completed = userStats != null ? userStats.completed_count : 0;
                    int rejected = userStats != null ? userStats.rejected_count : 0;

                    return Json(new { success = true, data = new { myRequests = total, pending, completed, rejected } }, JsonRequestBehavior.AllowGet);
                }
            }
            catch (Exception ex)
            {
                throw new ArgumentException(ex.Message);
            }
        }
        public JsonResult GetUserProfile(int UserId)
        {
            try
            {
                using (var connect = new MySystemContext())
                {
                    var userRecord = connect.tbl_users.FirstOrDefault(u => u.user_id == UserId);
                    if (userRecord == null) return Json(new { success = false, message = "User not found" }, JsonRequestBehavior.AllowGet);

                    return Json(new
                    {
                        success = true,
                        data = new
                        {
                            user_id = userRecord.user_id,
                            first_name = userRecord.first_name,
                            last_name = userRecord.last_name,
                            username = userRecord.username,
                            email = userRecord.email,
                            contact = userRecord.contact,
                            is_verified = userRecord.is_verified,
                            created_at = userRecord.created_at
                        }
                    }, JsonRequestBehavior.AllowGet);
                }
            }
            catch (Exception ex)
            {
                throw new ArgumentException(ex.Message);
            }
        }

        public string UpdateUserProfile(int UserId, string Username, string Email, string Contact, string NewPassword)
        {
            try
            {
                using (var connect = new MySystemContext())
                {
                    if (!string.IsNullOrEmpty(Username))
                    {
                        var taken = connect.tbl_users.FirstOrDefault(u => u.username == Username && u.user_id != UserId);
                        if (taken != null) return "Username is already taken. Please choose another.";
                    }

                    var userRecord = connect.tbl_users.FirstOrDefault(u => u.user_id == UserId);
                    if (userRecord == null) return "User not found";

                    if (!string.IsNullOrEmpty(Username)) userRecord.username = Username;
                    if (!string.IsNullOrEmpty(Email)) userRecord.email = Email;
                    if (!string.IsNullOrEmpty(Contact)) userRecord.contact = Contact;
                    if (!string.IsNullOrEmpty(NewPassword)) userRecord.password_hash = BCrypt.Net.BCrypt.HashPassword(NewPassword);
                    userRecord.updated_at = DateTime.Now;

                    connect.SaveChanges();

                    return "Success";
                }
            }
            catch (Exception ex)
            {
                throw new ArgumentException(ex.Message);
            }
        }

        public JsonResult GetUserNotifications(int UserId)
        {
            try
            {
                using (var connect = new MySystemContext())
                {
                    var notificationsData = (from n in connect.tbl_notification
                                             where n.user_id == UserId
                                             orderby n.sent_at descending
                                             select new
                                             {
                                                 notification_id = n.notification_id,
                                                 title = n.title,
                                                 message = n.message,
                                                 is_read = n.is_read,
                                                 sent_at = n.sent_at
                                             }).ToList();

                    return Json(new { success = true, data = notificationsData }, JsonRequestBehavior.AllowGet);
                }
            }
            catch (Exception ex)
            {
                throw new ArgumentException(ex.Message);
            }
        }

        public JsonResult GetAdminNotifications(int AdminId)
        {
            try
            {
                using (var connect = new MySystemContext())
                {
                    var notificationsData = (from n in connect.tbl_notification
                                             where n.admin_id == AdminId
                                             orderby n.sent_at descending
                                             select new
                                             {
                                                 notification_id = n.notification_id,
                                                 title = n.title,
                                                 message = n.message,
                                                 is_read = n.is_read,
                                                 sent_at = n.sent_at,
                                                 request_id = n.request_id
                                             }).ToList();

                    return Json(new { success = true, data = notificationsData }, JsonRequestBehavior.AllowGet);
                }
            }
            catch (Exception ex)
            {
                throw new ArgumentException(ex.Message);
            }
        }

        public string MarkNotificationRead(int NotificationId)
        {
            try
            {
                using (var connect = new MySystemContext())
                {
                    var notifRecord = connect.tbl_notification.FirstOrDefault(n => n.notification_id == NotificationId);
                    if (notifRecord == null) return "Notification not found";

                    notifRecord.is_read = 1;
                    notifRecord.read_at = DateTime.Now;
                    notifRecord.updated_at = DateTime.Now;
                    connect.SaveChanges();

                    return "Success";
                }
            }
            catch (Exception ex)
            {
                throw new ArgumentException(ex.Message);
            }
        }

        public JsonResult GetUnreadNotifCount(int UserId, bool IsAdmin)
        {
            try
            {
                using (var connect = new MySystemContext())
                {
                    int count = IsAdmin
                        ? connect.tbl_notification.Count(n => n.admin_id == UserId && n.is_read == 0)
                        : connect.tbl_notification.Count(n => n.user_id == UserId && n.is_read == 0);

                    return Json(new { success = true, data = new { count } }, JsonRequestBehavior.AllowGet);
                }
            }
            catch (Exception ex)
            {
                throw new ArgumentException(ex.Message);
            }
        }

        public string GenerateReport(int AdminId, string ReportType, string DateFrom, string DateTo)
        {
            try
            {
                using (var connect = new MySystemContext())
                {
                    DateTime from = DateTime.Parse(DateFrom);
                    DateTime to = DateTime.Parse(DateTo).AddDays(1).AddSeconds(-1);

                    var query = connect.tbl_documentrequest.Where(r => r.date_requested >= from && r.date_requested <= to);
                    int total = query.Count();
                    int pending = query.Count(r => r.status_id == 1);
                    int completed = query.Count(r => r.status_id == 3);
                    int rejected = query.Count(r => r.status_id == 4);

                    string content = "Type: " + ReportType + " | Period: " + from.ToString("MMM dd, yyyy") + " to " + to.ToString("MMM dd, yyyy") + " | Total: " + total + " | Pending: " + pending + " | Completed: " + completed + " | Rejected: " + rejected;

                    var reportData = new tbl_reports_model
                    {
                        admin_id = AdminId,
                        report_type = ReportType,
                        date_from = from,
                        date_to = to,
                        content = content,
                        generated_at = DateTime.Now,
                        created_at = DateTime.Now,
                        updated_at = DateTime.Now
                    };
                    connect.tbl_reports.Add(reportData);
                    connect.SaveChanges();

                    return "Success";
                }
            }
            catch (Exception ex)
            {
                throw new ArgumentException(ex.Message);
            }
        }

        public JsonResult GetReports(int AdminId)
        {
            try
            {
                using (var connect = new MySystemContext())
                {
                    var reportsData = (from r in connect.tbl_reports
                                       where r.admin_id == AdminId
                                       orderby r.generated_at descending
                                       select new
                                       {
                                           report_id = r.report_id,
                                           report_type = r.report_type,
                                           date_from = r.date_from,
                                           date_to = r.date_to,
                                           content = r.content,
                                           generated_at = r.generated_at
                                       }).ToList();

                    return Json(new { success = true, data = reportsData }, JsonRequestBehavior.AllowGet);
                }
            }
            catch (Exception ex)
            {
                throw new ArgumentException(ex.Message);
            }
        }

        public string DeleteReport(int ReportId)
        {
            try
            {
                using (var connect = new MySystemContext())
                {
                    var reportRecord = connect.tbl_reports.FirstOrDefault(r => r.report_id == ReportId);
                    if (reportRecord == null) return "Report not found";

                    connect.tbl_reports.Remove(reportRecord);
                    connect.SaveChanges();

                    return "Success";
                }
            }
            catch (Exception ex)
            {
                throw new ArgumentException(ex.Message);
            }
        }

        public string UpdateReport(int ReportId, string Content)
        {
            try
            {
                using (var connect = new MySystemContext())
                {
                    var reportRecord = connect.tbl_reports.FirstOrDefault(r => r.report_id == ReportId);
                    if (reportRecord == null) return "Report not found";

                    reportRecord.content = Content;
                    reportRecord.updated_at = DateTime.Now;
                    connect.SaveChanges();

                    return "Success";
                }
            }
            catch (Exception ex)
            {
                throw new ArgumentException(ex.Message);
            }
        }

        public JsonResult GetAllUsersList()
        {
            try
            {
                using (var connect = new MySystemContext())
                {
                    var usersData = (from u in connect.tbl_users
                                     join r in connect.tbl_roles on u.role_id equals r.role_id
                                     orderby u.role_id, u.user_id
                                     select new
                                     {
                                         user_id = u.user_id,
                                         first_name = u.first_name,
                                         last_name = u.last_name,
                                         username = u.username,
                                         email = u.email,
                                         contact = u.contact,
                                         role_id = u.role_id,
                                         role_name = r.role_name,
                                         created_at = u.created_at,
                                         is_verified = u.is_verified
                                     }).ToList();

                    return Json(new { success = true, data = usersData }, JsonRequestBehavior.AllowGet);
                }
            }
            catch (Exception ex)
            {
                throw new ArgumentException(ex.Message);
            }
        }

        [HttpPost]
        public string AddUserByAdmin(string FirstName, string LastName, string Username, string Email, string Contact, string Password, int RoleId, int AdminId)
        {
            try
            {
                using (var connect = new MySystemContext())
                {
                    var existingUsername = connect.tbl_users.FirstOrDefault(u => u.username == Username);
                    if (existingUsername != null) return "Username already exists";

                    var existingEmail = connect.tbl_users.FirstOrDefault(u => u.email == Email);
                    if (existingEmail != null) return "Email already exists";

                    string hash = BCrypt.Net.BCrypt.HashPassword(Password);

                    var userData = new tbl_users_model
                    {
                        first_name = FirstName,
                        last_name = LastName,
                        username = Username,
                        password_hash = hash,
                        contact = Contact,
                        email = Email,
                        role_id = RoleId,
                        is_verified = 1,
                        created_at = DateTime.Now,
                        updated_at = DateTime.Now
                    };
                    connect.tbl_users.Add(userData);
                    connect.SaveChanges();

                    if (RoleId == 1 || RoleId == 2 || RoleId == 3)
                    {
                        var adminData = new tbl_admin_model
                        {
                            role_id = RoleId,
                            is_active = 1,
                            first_name = FirstName,
                            last_name = LastName,
                            username = Username,
                            password_hash = hash,
                            email = Email,
                            contact_number = Contact,
                            created_at = DateTime.Now,
                            updated_at = DateTime.Now,
                            login_type = "admin_created"
                        };
                        connect.tbl_admin.Add(adminData);
                        connect.SaveChanges();
                    }
                    if (RoleId == 4)
                    {
                        connect.tbl_resident_stats.Add(new tbl_resident_stats_model
                        {
                            user_id = userData.user_id,
                            total_requests = 0,
                            pending_count = 0,
                            completed_count = 0,
                            rejected_count = 0,
                            last_updated = DateTime.Now,
                            stats_date = DateTime.Now,
                            created_at = DateTime.Now,
                            updated_at = DateTime.Now
                        });
                        connect.SaveChanges();

                        var dashStats = connect.tbl_dashboardstats.FirstOrDefault(s => s.admin_id == 21);
                        if (dashStats != null)
                        {
                            dashStats.residents_count = connect.tbl_resident_stats.Count();
                            dashStats.updated_at = DateTime.Now;
                            connect.SaveChanges();
                        }
                    }

                    string roleName = RoleId == 1 ? "Admin" : RoleId == 2 ? "Staff" : RoleId == 3 ? "Secretary" : "Resident";

                    var loginData = new tbl_login_history_model
                    {
                        username = Username,
                        role_name = roleName,
                        login_time = DateTime.Now,
                        created_at = DateTime.Now
                    };
                    connect.tbl_login_history.Add(loginData);

                    var logData = new tbl_activitylogs_model
                    {
                        admin_id = AdminId,
                        action = "Added new user: " + Username + " with role " + roleName,
                        log_timestamp = DateTime.Now,
                        ip_address = Request.UserHostAddress ?? "unknown",
                        created_at = DateTime.Now,
                        updated_at = DateTime.Now
                    };
                    connect.tbl_activitylogs.Add(logData);
                    connect.SaveChanges();

                    return "Success";
                }
            }
            catch (Exception ex)
            {
                throw new ArgumentException(ex.Message);
            }
        }

        [HttpPost]
        public string DeleteUser(int UserId, int AdminId)
        {
            try
            {
                using (var connect = new MySystemContext())
                {
                    var userRecord = connect.tbl_users.FirstOrDefault(u => u.user_id == UserId);
                    if (userRecord == null) return "User not found";
                    string username = userRecord.username;

                    var adminRecord = connect.tbl_admin.FirstOrDefault(a => a.username == username);
                    if (adminRecord != null) connect.tbl_admin.Remove(adminRecord);

                    var loginHistory = connect.tbl_login_history.Where(l => l.username == username).ToList();
                    connect.tbl_login_history.RemoveRange(loginHistory);

                    var statsRecord = connect.tbl_dashboardstats.FirstOrDefault(s => s.admin_id == UserId);
                    if (statsRecord != null) connect.tbl_dashboardstats.Remove(statsRecord);

                    var residentStatsRecord = connect.tbl_resident_stats.FirstOrDefault(s => s.user_id == UserId);
                    if (residentStatsRecord != null) connect.tbl_resident_stats.Remove(residentStatsRecord);

                    var roleHistory = connect.tbl_user_role_history.Where(h => h.user_id == UserId).ToList();
                    connect.tbl_user_role_history.RemoveRange(roleHistory);

                    connect.tbl_users.Remove(userRecord);
                    connect.SaveChanges();

                    var logData = new tbl_activitylogs_model
                    {
                        admin_id = AdminId,
                        action = "Deleted user: " + username,
                        log_timestamp = DateTime.Now,
                        ip_address = Request.UserHostAddress ?? "unknown",
                        created_at = DateTime.Now,
                        updated_at = DateTime.Now
                    };
                    connect.tbl_activitylogs.Add(logData);
                    connect.SaveChanges();

                    var dashStats = connect.tbl_dashboardstats.FirstOrDefault(s => s.admin_id == 21);
                    if (dashStats != null)
                    {
                        dashStats.residents_count = connect.tbl_resident_stats.Count();
                        dashStats.updated_at = DateTime.Now;
                        connect.SaveChanges();
                    }

                    return "Success";
                }
            }
            catch (Exception ex)
            {
                throw new ArgumentException(ex.Message);
            }
        }

        public JsonResult GetResidentRegistrationsByMonth()
        {
            try
            {
                using (var connect = new MySystemContext())
                {
                    var dashStats = connect.tbl_dashboardstats.FirstOrDefault(s => s.admin_id == 21);
                    var result = new int[12];
                    if (dashStats != null)
                    {
                        var curMonth = DateTime.Now.Month - 1;
                        result[curMonth] = dashStats.residents_count;
                    }

                    return Json(new { success = true, data = result }, JsonRequestBehavior.AllowGet);
                }
            }
            catch (Exception ex)
            {
                throw new ArgumentException(ex.Message);
            }
        }

        public JsonResult GetRequestStatuses()
        {
            try
            {
                using (var connect = new MySystemContext())
                {
                    var statusesData = (from rs in connect.tbl_requeststatus
                                        where rs.is_active == 1 && rs.status_name != "Registered Users"
                                        orderby rs.sort_order
                                        select new
                                        {
                                            status_id = rs.status_id,
                                            status_name = rs.status_name,
                                            color_code = rs.color_code,
                                            description = rs.description
                                        }).ToList();

                    return Json(new { success = true, data = statusesData }, JsonRequestBehavior.AllowGet);
                }
            }
            catch (Exception ex)
            {
                throw new ArgumentException(ex.Message);
            }
        }

        public JsonResult GetRecentLogins()
        {
            try
            {
                using (var connect = new MySystemContext())
                {
                    var loginsData = (from l in connect.tbl_login_history
                                      orderby l.login_time descending
                                      select new
                                      {
                                          username = l.username,
                                          role_name = l.role_name,
                                          login_time = l.login_time
                                      }).Take(20).ToList();

                    return Json(new { success = true, data = loginsData }, JsonRequestBehavior.AllowGet);
                }
            }
            catch (Exception ex)
            {
                throw new ArgumentException(ex.Message);
            }
        }

        public JsonResult GetUserRoleHistory(int UserId)
        {
            try
            {
                using (var connect = new MySystemContext())
                {
                    var roleHistoryData = (from h in connect.tbl_user_role_history
                                           join r in connect.tbl_roles on h.role_id equals r.role_id
                                           where h.user_id == UserId
                                           orderby h.assigned_at descending
                                           select new
                                           {
                                               history_id = h.history_id,
                                               assigned_at = h.assigned_at,
                                               role_name = r.role_name,
                                               role_description = r.role_description,
                                               assigned_by = h.assigned_by
                                           }).ToList();

                    return Json(new { success = true, data = roleHistoryData }, JsonRequestBehavior.AllowGet);
                }
            }
            catch (Exception ex)
            {
                throw new ArgumentException(ex.Message);
            }
        }

        public JsonResult GetPieChart()
        {
            try
            {
                using (var connect = new MySystemContext())
                {
                    var getStats = connect.tbl_dashboardstats.Select(x => x).ToList();
                    List<string> listLabels = new List<string>();
                    List<int> listData = new List<int>();

                    var stats = getStats.FirstOrDefault(s => s.admin_id == 21);

                    int total = stats != null ? stats.total_requests : 0;
                    int pending = stats != null ? stats.pending_count : 0;
                    int completed = stats != null ? stats.completed_count : 0;
                    int rejected = stats != null ? stats.rejected_count : 0;
                    int residents = stats != null ? stats.residents_count : connect.tbl_users.Count(u => u.role_id == 4);

                    listLabels.Add("Total Requests");
                    listLabels.Add("Pending");
                    listLabels.Add("Completed");
                    listLabels.Add("Rejected");
                    listLabels.Add("Residents");

                    listData.Add(total);
                    listData.Add(pending);
                    listData.Add(completed);
                    listData.Add(rejected);
                    listData.Add(residents);

                    var pieChartData = new ChartDashboardStatsModel()
                    {
                        barLabels = listLabels,
                        barSeries = new List<string> { "Status Breakdown" },
                        barData = new List<List<int>> { listData }
                    };

                    return Json(pieChartData, JsonRequestBehavior.AllowGet);
                }
            }
            catch (Exception ex)
            {
                throw new ArgumentException(ex.Message);
            }
        }

        public JsonResult GetBarGraph()
        {
            try
            {
                using (var connect = new MySystemContext())
                {
                    var getRequests = connect.tbl_documentrequest.Select(x => x).ToList();
                    List<int> listYearRequested = new List<int>();
                    List<List<int>> barRequests = new List<List<int>>();

                    foreach (var req in getRequests)
                    {
                        var year_requested = req.date_requested.Year;
                        listYearRequested.Add(year_requested);
                    }

                    var distinceYear = listYearRequested.Distinct();

                    var getStatus = connect.tbl_requeststatus.Select(x => x).ToList();
                    var statusDesc = getStatus.Select(x => x.status_name).ToList();

                    var dashStats = connect.tbl_dashboardstats.FirstOrDefault(s => s.admin_id == 21);
                    int curYear = DateTime.Now.Year;

                    foreach (var year in distinceYear)
                    {
                        List<int> totalStatusRequests = new List<int>();
                        foreach (var status in getStatus)
                        {
                            var getTotalPerStatus = getRequests.Where(x => x.status_id.Equals(status.status_id) && x.date_requested.Year.Equals(year)).Count();

                            // Sync current year live stats from tbl_dashboardstats
                            if (year == curYear && dashStats != null)
                            {
                                if (status.status_name == "Pending") getTotalPerStatus = dashStats.pending_count;
                                else if (status.status_name == "Completed") getTotalPerStatus = dashStats.completed_count;
                                else if (status.status_name == "Rejected") getTotalPerStatus = dashStats.rejected_count;
                                else if (status.status_name == "Registered Users") getTotalPerStatus = dashStats.residents_count;
                            }

                            totalStatusRequests.Add(getTotalPerStatus);
                        }
                        barRequests.Add(totalStatusRequests);
                    }

                    var barChartData = new ChartDashboardStatsModel()
                    {
                        barLabels = distinceYear.Select(y => y.ToString()).ToList(),
                        barSeries = statusDesc,
                        barData = barRequests
                    };

                    return Json(barChartData, JsonRequestBehavior.AllowGet);
                }
            }
            catch (Exception ex)
            {
                throw new ArgumentException(ex.Message);
            }
        }

        public JsonResult GetLineChart()
        {
            try
            {
                using (var connect = new MySystemContext())
                {
                    var now = DateTime.Now;
                    var getRequests = connect.tbl_documentrequest.Select(x => x).ToList();
                    List<string> listDays = new List<string>();
                    List<List<int>> lineRequests = new List<List<int>>();

                    listDays.Add("Monday");
                    listDays.Add("Tuesday");
                    listDays.Add("Wednesday");
                    listDays.Add("Thursday");
                    listDays.Add("Friday");
                    listDays.Add("Saturday");
                    listDays.Add("Sunday");

                    List<int> pendingByDay = new List<int> { 0, 0, 0, 0, 0, 0, 0 };
                    List<int> completedByDay = new List<int> { 0, 0, 0, 0, 0, 0, 0 };

                    foreach (var r in getRequests)
                    {
                        if (r.date_requested.Year == now.Year && r.date_requested.Month == now.Month)
                        {
                            int jsDay = (int)r.date_requested.DayOfWeek;
                            int idx = jsDay == 0 ? 6 : jsDay - 1;
                            if (r.status_id == 1) pendingByDay[idx]++;
                            else if (r.status_id == 3) completedByDay[idx]++;
                        }
                    }

                    lineRequests.Add(pendingByDay);
                    lineRequests.Add(completedByDay);

                    var lineChartData = new ChartDashboardStatsModel()
                    {
                        barLabels = listDays,
                        barSeries = new List<string> { "Pending", "Completed" },
                        barData = lineRequests
                    };

                    return Json(lineChartData, JsonRequestBehavior.AllowGet);
                }
            }
            catch (Exception ex)
            {
                throw new ArgumentException(ex.Message);
            }
        }

        public JsonResult GetCardDashboardStats()
        {
            try
            {
                using (var connect = new MySystemContext())
                {
                    var requestData = (from request in connect.tbl_documentrequest
                                       join status in connect.tbl_requeststatus on request.status_id equals status.status_id
                                       select new { request, status }).ToList();

                    var statusData = connect.tbl_requeststatus
                        .Where(x => x.is_active == 1 && x.status_name != "Processing")
                        .OrderBy(x => x.sort_order)
                        .ToList();

                    var dashboardStats = connect.tbl_dashboardstats.FirstOrDefault(s => s.admin_id == 21);

                    var userCount = dashboardStats != null ? dashboardStats.residents_count : connect.tbl_users.Count(u => u.role_id == 4);

                    int totalRequests = dashboardStats != null ? dashboardStats.total_requests : requestData.Count();
                    int pendingCount = dashboardStats != null ? dashboardStats.pending_count : requestData.Where(x => x.request.status_id == 1).Count();
                    int completedCount = dashboardStats != null ? dashboardStats.completed_count : requestData.Where(x => x.request.status_id == 3).Count();
                    int rejectedCount = dashboardStats != null ? dashboardStats.rejected_count : requestData.Where(x => x.request.status_id == 4).Count();

                    var colorMap = new Dictionary<string, string>
                    {
                        { "Total Requests", "#10b981" },
                        { "Pending", "#f59e0b" },
                        { "Completed", "#3b82f6" },
                        { "Rejected", "#ef4444" },
                        { "Registered Users", "#FB7185" }
                    };

                    List<CardDashboardModel> cardDashboardModel = new List<CardDashboardModel>();

                    cardDashboardModel.Add(new CardDashboardModel()
                    {
                        StatusName = "Total Requests",
                        StatusCount = totalRequests,
                        ColorCode = colorMap["Total Requests"]
                    });

                    foreach (var data in statusData)
                    {
                        int statusCount;
                        if (data.status_name == "Registered Users")
                        {
                            statusCount = userCount;
                        }
                        else if (data.status_name == "Pending")
                        {
                            statusCount = pendingCount;
                        }
                        else if (data.status_name == "Completed")
                        {
                            statusCount = completedCount;
                        }
                        else if (data.status_name == "Rejected")
                        {
                            statusCount = rejectedCount;
                        }
                        else
                        {
                            statusCount = requestData.Where(x => x.status.status_id == data.status_id).Count();
                        }

                        var cardDashboardData = new CardDashboardModel()
                        {
                            StatusName = data.status_name,
                            StatusCount = statusCount,
                            ColorCode = colorMap.ContainsKey(data.status_name) ? colorMap[data.status_name] : "#10b981"
                        };

                        cardDashboardModel.Add(cardDashboardData);
                    }

                    return Json(new { success = true, data = cardDashboardModel }, JsonRequestBehavior.AllowGet);
                }
            }
            catch (Exception ex)
            {
                throw new ArgumentException(ex.Message);
            }
        }

        public JsonResult GetResidentCardStats(int UserId)
        {
            try
            {
                using (var connect = new MySystemContext())
                {
                    var userStats = connect.tbl_resident_stats.FirstOrDefault(s => s.user_id == UserId);

                    int total = userStats != null ? userStats.total_requests : 0;
                    int pending = userStats != null ? userStats.pending_count : 0;
                    int completed = userStats != null ? userStats.completed_count : 0;
                    int rejected = userStats != null ? userStats.rejected_count : 0;

                    var colorMap = new Dictionary<string, string>
                    {
                        { "Total Requests", "#10b981" },
                        { "Pending", "#f59e0b" },
                        { "Completed", "#3b82f6" },
                        { "Rejected", "#ef4444" }
                    };
                    var iconMap = new Dictionary<string, string>
                    {
                        { "Total Requests", "description" },
                        { "Pending", "pending_actions" },
                        { "Completed", "task_alt" },
                        { "Rejected", "cancel" }
                    };

                    var statusData = connect.tbl_requeststatus
                        .Where(x => x.is_active == 1 && x.status_name != "Registered Users" && x.status_name != "Processing").OrderBy(x => x.sort_order).ToList();

                    var cardList = new List<CardDashboardModel>
                    {
                        new CardDashboardModel { StatusName = "Total Requests", StatusCount = total, ColorCode = colorMap.ContainsKey("Total Requests") ? colorMap["Total Requests"] : "#10b981", IconName = iconMap.ContainsKey("Total Requests") ? iconMap["Total Requests"] : "description" }
                    };

                    foreach (var status in statusData)
                    {
                        int statusCount;
                        if (status.status_name == "Pending") statusCount = pending;
                        else if (status.status_name == "Completed") statusCount = completed;
                        else if (status.status_name == "Rejected") statusCount = rejected;
                        else statusCount = 0;

                        cardList.Add(new CardDashboardModel
                        {
                            StatusName = status.status_name,
                            StatusCount = statusCount,
                            ColorCode = colorMap.ContainsKey(status.status_name) ? colorMap[status.status_name] : "#10b981",
                            IconName = iconMap.ContainsKey(status.status_name) ? iconMap[status.status_name] : "description"
                        });
                    }

                    return Json(new { success = true, data = cardList }, JsonRequestBehavior.AllowGet);
                }
            }
            catch (Exception ex)
            {
                throw new ArgumentException(ex.Message);
            }
        }

        public JsonResult GetResidentBarGraph(int UserId)
        {
            try
            {
                using (var connect = new MySystemContext())
                {
                    var getStats = connect.tbl_resident_stats.Select(x => x).ToList();
                    List<string> listMonths = new List<string>();
                    List<List<int>> barRequests = new List<List<int>>();

                    listMonths.Add("Jan"); listMonths.Add("Feb"); listMonths.Add("Mar");
                    listMonths.Add("Apr"); listMonths.Add("May"); listMonths.Add("Jun");
                    listMonths.Add("Jul"); listMonths.Add("Aug"); listMonths.Add("Sep");
                    listMonths.Add("Oct"); listMonths.Add("Nov"); listMonths.Add("Dec");

                    var userStats = getStats.FirstOrDefault(s => s.user_id == UserId);

                    int total = userStats != null ? userStats.total_requests : 0;
                    int pending = userStats != null ? userStats.pending_count : 0;
                    int completed = userStats != null ? userStats.completed_count : 0;
                    int rejected = userStats != null ? userStats.rejected_count : 0;

                    var userRequests = connect.tbl_documentrequest.Where(r => r.user_id == UserId).ToList();

                    List<int> totalArr = new List<int> { 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0 };
                    List<int> pendingArr = new List<int> { 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0 };
                    List<int> completedArr = new List<int> { 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0 };
                    List<int> rejectedArr = new List<int> { 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0 };

                    foreach (var r in userRequests)
                    {
                        int m = r.date_requested.Month - 1;
                        totalArr[m]++;
                        if (r.status_id == 1) pendingArr[m]++;
                        else if (r.status_id == 3) completedArr[m]++;
                        else if (r.status_id == 4) rejectedArr[m]++;
                    }

                    barRequests.Add(totalArr);
                    barRequests.Add(pendingArr);
                    barRequests.Add(completedArr);
                    barRequests.Add(rejectedArr);

                    var barChartData = new ChartDashboardStatsModel()
                    {
                        barLabels = listMonths,
                        barSeries = new List<string> { "Total", "Pending", "Completed", "Rejected" },
                        barData = barRequests
                    };

                    return Json(barChartData, JsonRequestBehavior.AllowGet);
                }
            }
            catch (Exception ex)
            {
                throw new ArgumentException(ex.Message);
            }
        }

        public JsonResult GetResidentPieChart(int UserId)
        {
            try
            {
                using (var connect = new MySystemContext())
                {
                    var getStats = connect.tbl_resident_stats.Select(x => x).ToList();
                    List<string> listLabels = new List<string>();
                    List<int> listData = new List<int>();

                    var userStats = getStats.FirstOrDefault(s => s.user_id == UserId);

                    int total = userStats != null ? userStats.total_requests : 0;
                    int pending = userStats != null ? userStats.pending_count : 0;
                    int completed = userStats != null ? userStats.completed_count : 0;
                    int rejected = userStats != null ? userStats.rejected_count : 0;

                    listLabels.Add("Total Requests");
                    listLabels.Add("Pending");
                    listLabels.Add("Completed");
                    listLabels.Add("Rejected");

                    listData.Add(total);
                    listData.Add(pending);
                    listData.Add(completed);
                    listData.Add(rejected);

                    var pieChartData = new ChartDashboardStatsModel()
                    {
                        barLabels = listLabels, 
                        barSeries = new List<string> { "My Request Stats" },
                        barData = new List<List<int>> { listData }
                    };

                    return Json(pieChartData, JsonRequestBehavior.AllowGet);
                }
            }
            catch (Exception ex)
            {
                throw new ArgumentException(ex.Message);
            }
        }
    }
}