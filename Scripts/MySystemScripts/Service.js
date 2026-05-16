var app = angular.module("MySystem");
app.service("MySystem", function ($http) {

    this.deleteRequest = function (id) {
        var response = $http({
            url: "/MySystem/DeleteRequest",
            method: "POST",
            data: {
                RequestId: id
            }
        });
        return response;
    };

    this.deleteUser = function (uid, aid) {
        var response = $http({
            url: "/MySystem/DeleteUser",
            method: "POST",
            data: {
                UserId: uid,
                AdminId: aid
            }
        });
        return response;
    };

    this.upsertService = function (f, l, u, p, ph, e, a) {
        var response = $http({
            url: "/MySystem/UpSert",
            method: "POST",
            data: {
                FName: f,
                LName: l,
                UName: u,
                Password: p,
                PhoneNumber: ph,
                Email: e,
                Address: a
            }
        });
        return response;
    };

    this.loginService = function (e, p) {
        var response = $http({
            url: "/MySystem/Login",
            method: "POST",
            data: {
                Email: e,
                Password: p
            }
        });
        return response;
    };

    this.getDocumentTypes = function () {
        return $http.get("/MySystem/GetDocumentTypes");
    };

    this.submitDocumentRequest = function (u, d, p) {
        var response = $http({
            url: "/MySystem/SubmitDocumentRequest",
            method: "POST",
            data: {
                UserId: u,
                DocTypeId: d,
                Purpose: p
            }
        });
        return response;
    };

    this.getUserRequests = function (u) {
        var response = $http({
            url: "/MySystem/GetUserRequests",
            method: "GET",
            params: { UserId: u }
        });
        return response;
    };

    this.getUserDashboardStats = function (u) {
        var response = $http({
            url: "/MySystem/GetUserDashboardStats",
            method: "GET",
            params: { UserId: u }
        });
        return response;
    };

    this.getUserProfile = function (u) {
        var response = $http({
            url: "/MySystem/GetUserProfile",
            method: "GET",
            params: { UserId: u }
        });
        return response;
    };

    this.updateUserProfile = function (u, un, e, c, p) {
        var response = $http({
            url: "/MySystem/UpdateUserProfile",
            method: "POST",
            data: {
                UserId: u,
                Username: un,
                Email: e,
                Contact: c,
                NewPassword: p
            }
        });
        return response;
    };

    this.getUserNotifications = function (u) {
        var response = $http({
            url: "/MySystem/GetUserNotifications",
            method: "GET",
            params: {
                UserId: u
            }
        });
        return response;
    };

    this.markNotificationRead = function (id) {
        var response = $http({
            url: "/MySystem/MarkNotificationRead",
            method: "POST",
            data: {
                NotificationId: id
            }
        });
        return response;
    };

    this.getAllRequests = function () {
        return $http.get("/MySystem/GetAllRequests");
    };

    this.updateRequestStatus = function (r, s, rem, a) {
        var response = $http({
            url: "/MySystem/UpdateRequestStatus",
            method: "POST",
            data: {
                RequestId: r,
                StatusId: s,
                Remarks: rem,
                AdminId: a
            }
        });
        return response;
    };

    this.approveRequest = function (r, a) {
        var response = $http({
            url: "/MySystem/ApproveRequest",
            method: "POST",
            data: {
                RequestId: r,
                AdminId: a
            }
        });
        return response;
    };

    this.addDocumentType = function (a, tn, d, req, pd, f) {
        var response = $http({
            url: "/MySystem/AddDocumentType",
            method: "POST",
            data: {
                AdminId: a,
                TypeName: tn,
                Description: d,
                Requirements: req,
                ProcessingDays: pd,
                Fee: f
            }
        });
        return response;
    };

    this.deleteDocumentType = function (id) {
        var response = $http({
            url: "/MySystem/DeleteDocumentType",
            method: "POST",
            data: { DocTypeId: id }
        });
        return response;
    };

    this.getRequestStatuses = function () {
        return $http.get("/MySystem/GetRequestStatuses");
    };

    this.generateReport = function (a, t, df, dt) {
        var response = $http({
            url: "/MySystem/GenerateReport",
            method: "POST",
            data: {
                AdminId: a,
                ReportType: t,
                DateFrom: df,
                DateTo: dt
            }
        });
        return response;
    };

    this.getReports = function (a) {
        var response = $http({
            url: "/MySystem/GetReports",
            method: "GET",
            params: {
                AdminId: a
            }
        });
        return response;
    };

    this.deleteReport = function (id) {
        var response = $http({
            url: "/MySystem/DeleteReport",
            method: "POST",
            data: {
                ReportId: id
            }
        });
        return response;
    };

    this.updateReport = function (id, c) {
        var response = $http({
            url: "/MySystem/UpdateReport",
            method: "POST",
            data: {
                ReportId: id,
                Content: c
            }
        });
        return response;
    };

    this.getAdminNotifications = function (a) {
        var response = $http({
            url: "/MySystem/GetAdminNotifications",
            method: "GET",
            params: {
                AdminId: a
            }
        });
        return response;
    };

    this.getDashboardStats = function () {
        return $http.get("/MySystem/GetDashboardStats");
    };

    this.getUnreadNotifCount = function (u, ia) {
        var response = $http({
            url: "/MySystem/GetUnreadNotifCount",
            method: "GET",
            params: {
                UserId: u,
                IsAdmin: ia
            }
        });
        return response;
    };

    this.getRecentLogins = function () {
        return $http.get("/MySystem/GetRecentLogins");
    };

    this.getAllUsersWithRoles = function () {
        return $http.get("/MySystem/GetAllUsersWithRoles");
    };

    this.changeUserRole = function (u, r, a) {
        var response = $http({
            url: "/MySystem/ChangeUserRole",
            method: "POST",
            data: {
                UserId: u,
                NewRoleId: r,
                AdminId: a
            }
        });
        return response;
    };

    this.getAllUsersList = function () {
        return $http.get("/MySystem/GetAllUsersList");
    };

    this.getResidentRegistrationsByMonth = function () {
        return $http.get("/MySystem/GetResidentRegistrationsByMonth");
    };

    this.addUserByAdmin = function (f, l, u, e, c, p, r, a) {
        var response = $http({
            url: "/MySystem/AddUserByAdmin",
            method: "POST",
            data: {
                FirstName: f,
                LastName: l,
                Username: u,
                Email: e,
                Contact: c,
                Password: p,
                RoleId: r,
                AdminId: a
            }
        });
        return response;
    };

    this.getAllDashboardStats = function () {
        return $http.get("/MySystem/GetAllDashboardStats");
    };

    this.getCardDashboardService = function () {
        return $http.get("/MySystem/GetCardDashboardStats");
    };

    this.getChartDashboardStatsService = function () {
        return $http.get("/MySystem/GetBarGraph");
    };

    this.getChartLineService = function () {
        return $http.get("/MySystem/GetLineChart");
    };

    this.getChartPieService = function () {
        return $http.get("/MySystem/GetPieChart");
    };

    this.getResidentCardStats = function (userId) {
        var response = $http({
            url: "/MySystem/GetResidentCardStats",
            method: "GET",
            params: { UserId: userId }
        });
        return response;
    };

    this.getResidentBarGraph = function (userId) {
        var response = $http({
            url: "/MySystem/GetResidentBarGraph",
            method: "GET",
            params: { UserId: userId }
        });
        return response;
    };

    this.getResidentPieChart = function (userId) {
        var response = $http({
            url: "/MySystem/GetResidentPieChart",
            method: "GET",
            params: { UserId: userId }
        });
        return response;
    };

});