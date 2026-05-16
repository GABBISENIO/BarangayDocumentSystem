// feature-update branch test
var app = angular.module("MySystem", ['chart.js']);

app.filter('range', function () {
    return function (input, total) {
        total = parseInt(total, 10);
        if (isNaN(total) || total <= 0) return [];
        for (var i = 0; i < total; i++) {
            input.push(i);
        }
        return input;
    };
});

var DB = {
    get: function (k) { return JSON.parse(localStorage.getItem(k)) || []; },
    getOne: function (k) { return JSON.parse(localStorage.getItem(k)) || null; },
    set: function (k, v) { localStorage.setItem(k, JSON.stringify(v)); }
};
Chart.defaults.global.defaultFontColor = '#111a15';
Chart.defaults.global.defaultFontSize = 12;
Chart.defaults.global.defaultFontStyle = '600';
Chart.defaults.global.defaultFontFamily = 'DM Sans';

app.controller("MySystemController", function ($scope, $window, $interval, MySystem) {

    var user = DB.getOne("CurrentLoggedInUser");

    if (user) {
        $scope.FName = user.FName;
        $scope.LName = user.LName;
        $scope.currentUserId = user.user_id;
        $scope.currentRoleId = user.role_id;
        $scope.currentAdminId = user.admin_id;
        $scope.currentUName = user.UName;
    }
    $scope.documentTypes = [];
    $scope.selectedDocType = null;
    $scope.requestPurpose = "";
    $scope.userRequests = [];
    $scope.userProfile = {};
    $scope.editUsername = "";
    $scope.editEmail = "";
    $scope.editContact = "";
    $scope.editNewPassword = "";
    $scope.editConfirmPassword = "";
    $scope.userNotifications = [];
    $scope.allRequests = [];
    $scope.allStatuses = [];
    $scope.selectedRequestId = null;
    $scope.selectedRequest = null;
    $scope.newStatusId = null;
    $scope.newRemarks = "";
    $scope.allDocTypes = [];
    $scope.newTypeName = "";
    $scope.newTypeDesc = "";
    $scope.newTypeReqs = "";
    $scope.newTypeDays = "";
    $scope.newTypeFee = "";
    $scope.reportsList = [];
    $scope.reportType = "Monthly";
    $scope.reportDateFrom = "";
    $scope.reportDateTo = "";
    $scope.editingReport = null;
    $scope.editReportContent = "";
    $scope.showNewResidentCard = false;
    $scope.newResidentCount = 0;
    $scope.newCardVisible = false;
    $scope.allUsersList = [];
    $scope.showAddUserModal = false;
    $scope.newUser = {};
    $scope.adminNotifications = [];
    $scope.recentLogins = [];
    $scope.dashStats = { total: 0, pending: 0, completed: 0, rejected: 0, residents: 0 };
    $scope.recentAdminRequests = [];
    $scope.userDashStats = { myRequests: 0, pending: 0, completed: 0, rejected: 0 };
    $scope.recentRequests = [];
    $scope.showNotifDropdown = false;
    $scope.bellNotifications = [];
    $scope.unreadCount = 0;
    $scope.pwStrength = 0;
    $scope.editPwStrength = 0;
    $scope.phoneNonNumericWarning = false;
    $scope.processingDaysWarning = "";
    $scope.feeWarning = "";
    $scope.warningTimeout = null;
    $scope.trackSearch = '';
    $scope.trackFilter = '';
    $scope.sortField = 'date_requested';
    $scope.sortDir = 'desc';
    $scope.pendingUrgencyCount = 0;
    $scope.avgProcessingDays = null;
    $scope.dashboardLoadError = false;
    $scope.cardDashboardLoading = true;
    $scope.globalSearch = '';
    $scope.sidebarCollapsed = false;

    $scope.toggleSidebar = function () {
        $scope.sidebarCollapsed = !$scope.sidebarCollapsed;
    };

    $scope.barlabels = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    $scope.bardata = [];
    $scope.piedata = [];

    $scope.chartColors = [];

    $scope.pieColors = ['#10b981', '#f59e0b', '#3b82f6', '#ef4444', '#FB7185'];
    $scope.barColors = ['#10b981', '#f59e0b', '#3b82f6', '#ef4444', '#FB7185'];
    $scope.barOptions = {
        responsive: true,
        maintainAspectRatio: true,
        legend: { display: false },
        tooltips: {
            mode: 'index', intersect: false,
            backgroundColor: '#0f2318',
            titleFontFamily: 'DM Sans', titleFontSize: 12, titleFontColor: 'rgba(255,255,255,0.7)',
            bodyFontFamily: 'DM Sans', bodyFontSize: 13, bodyFontColor: '#ffffff',
            borderColor: 'rgba(255,255,255,0.08)', borderWidth: 1,
            cornerRadius: 8, xPadding: 12, yPadding: 10
        },
        scales: {
            xAxes: [{ gridLines: { display: false }, ticks: { fontFamily: 'DM Sans', fontSize: 12, fontColor: '#111a15', fontStyle: '600' }, barPercentage: 0.6, categoryPercentage: 0.7 }],
            yAxes: [{ gridLines: { color: 'rgba(100,100,100,0.25)', zeroLineColor: 'rgba(50,50,50,0.5)', drawBorder: false }, ticks: { fontFamily: 'DM Sans', fontSize: 12, fontColor: '#111a15', fontStyle: '600', beginAtZero: true, padding: 8, callback: function (v) { if (Math.floor(v) === v) return v; } } }]
        }
    };

    $scope.pieOptions = {
        responsive: true,
        maintainAspectRatio: true,
        legend: { display: false },
        cutoutPercentage: 0,
        tooltips: {
            backgroundColor: '#0f2318',
            titleFontFamily: 'DM Sans', titleFontSize: 12, titleFontColor: 'rgba(255,255,255,0.7)',
            bodyFontFamily: 'DM Sans', bodyFontSize: 13, bodyFontColor: '#ffffff',
            borderColor: 'rgba(255,255,255,0.08)', borderWidth: 1,
            cornerRadius: 8, xPadding: 12, yPadding: 10,
            callbacks: {
                label: function (ti, d) {
                    var ds = d.datasets[ti.datasetIndex];
                    var tot = ds.data.reduce(function (a, b) { return a + b; }, 0);
                    var cur = ds.data[ti.index];
                    return ' ' + d.labels[ti.index] + ': ' + cur + ' (' + (tot > 0 ? Math.round(cur / tot * 100) : 0) + '%)';
                }
            }
        },
        animation: { animateRotate: true, animateScale: true }
    };
    $scope.lineOptions = {
        responsive: true,
        maintainAspectRatio: false,
        legend: { display: false },
        elements: {
            line: { fill: true, tension: 0.2 }
        },
        tooltips: {
            mode: 'index', intersect: false,
            backgroundColor: '#0f2318',
            titleFontFamily: 'DM Sans', titleFontSize: 12, titleFontColor: 'rgba(255,255,255,0.7)',
            bodyFontFamily: 'DM Sans', bodyFontSize: 13, bodyFontColor: '#ffffff',
            borderColor: 'rgba(255,255,255,0.08)', borderWidth: 1,
            cornerRadius: 8, xPadding: 12, yPadding: 10
        },
        scales: {
            xAxes: [{
                gridLines: { display: false },
                ticks: { fontFamily: 'DM Sans', fontSize: 11, fontColor: '#6b7a70', fontStyle: '600' }
            }],
            yAxes: [{
                gridLines: { color: 'rgba(100,100,100,0.1)', zeroLineColor: 'rgba(50,50,50,0.2)', drawBorder: false },
                ticks: {
                    fontFamily: 'DM Sans', fontSize: 11, fontColor: '#6b7a70', fontStyle: '600', beginAtZero: true, padding: 8,
                    callback: function (v) { if (Math.floor(v) === v) return v; }
                }
            }]
        }
    };

    $scope.setSortField = function (f) {
        $scope.sortField === f
            ? ($scope.sortDir = $scope.sortDir === 'asc' ? 'desc' : 'asc')
            : ($scope.sortField = f, $scope.sortDir = 'desc');
        $scope.trackCurrentPage = 1;
    };

    $scope.trackCurrentPage = 1;
    $scope.trackPageSize = 10;

    $scope.trackTotalPages = function () {
        return Math.max(1, Math.ceil($scope.filteredTrackRequests().length / $scope.trackPageSize));
    };

    $scope.trackPageStart = function () {
        return ($scope.trackCurrentPage - 1) * $scope.trackPageSize;
    };

    $scope.trackPageEnd = function () {
        return Math.min($scope.trackCurrentPage * $scope.trackPageSize, $scope.filteredTrackRequests().length);
    };

    $scope.pagedTrackRequests = function () {
        var start = $scope.trackPageStart();
        return $scope.filteredTrackRequests().slice(start, start + $scope.trackPageSize);
    };

    $scope.trackGoToPage = function (p) {
        if (p < 1 || p > $scope.trackTotalPages()) return;
        $scope.trackCurrentPage = p;
    };

    $scope.trackNextPage = function () { $scope.trackGoToPage($scope.trackCurrentPage + 1); };
    $scope.trackPrevPage = function () { $scope.trackGoToPage($scope.trackCurrentPage - 1); };

    $scope.trackPageNumbers = function () {
        var total = $scope.trackTotalPages();
        var current = $scope.trackCurrentPage;
        var pages = [];
        var start = Math.max(1, current - 2);
        var end = Math.min(total, start + 4);
        if (end - start < 4) start = Math.max(1, end - 4);
        for (var i = start; i <= end; i++) pages.push(i);
        return pages;
    };

    $scope.toggleSortDir = function () {
        $scope.sortDir = $scope.sortDir === 'asc' ? 'desc' : 'asc';
    };

    $scope.filteredTrackRequests = function () {
        var list = ($scope.allRequests || []).filter(function (r) {
            var q = ($scope.trackSearch || '').toLowerCase().trim();
            var matchesFilter = !$scope.trackFilter ||
                ($scope.trackFilter === 'Approved'
                    ? (r.status_name && (r.status_name.toLowerCase().indexOf('approved') !== -1 || r.status_name.toLowerCase().indexOf('completed') !== -1))
                    : (r.status_name && r.status_name.toLowerCase().indexOf($scope.trackFilter.toLowerCase()) !== -1));
            var matchesSearch = !q ||
                (r.full_name && r.full_name.toLowerCase().indexOf(q) !== -1) ||
                (r.username && r.username.toLowerCase().indexOf(q) !== -1) ||
                (r.type_name && r.type_name.toLowerCase().indexOf(q) !== -1);
            return matchesFilter && matchesSearch;
        });

        list.sort(function (a, b) {
            var field = $scope.sortField || 'date_requested';
            var av = a[field] || '';
            var bv = b[field] || '';
            if (field === 'date_requested') {
                av = new Date(av).getTime() || 0;
                bv = new Date(bv).getTime() || 0;
            } else {
                av = (av + '').toLowerCase();
                bv = (bv + '').toLowerCase();
            }
            if (av < bv) return $scope.sortDir === 'asc' ? -1 : 1;
            if (av > bv) return $scope.sortDir === 'asc' ? 1 : -1;
            return 0;
        });

        return list;
    };

    $scope.fixDate = function (obj) {
        if (!obj) return;
        var fields = ['date_requested', 'date_released', 'sent_at', 'created_at', 'updated_at', 'generated_at', 'read_at'];
        fields.forEach(function (f) {
            if (obj[f] && typeof obj[f] === "string" && obj[f].indexOf('/Date(') !== -1)
                obj[f] = new Date(parseInt(obj[f].replace('/Date(', '').replace(')/', '')));
        });
    };

    $scope.normalizeStatus = function (s) {
        if (!s) return 'other';
        var l = s.toLowerCase().trim();
        if (l === 'pending') return 'Pending';
        if (l === 'rejected') return 'Rejected';
        if (l === 'completed') return 'Approved';
        if (l.indexOf('review') !== -1 || l.indexOf('process') !== -1) return 'Under Review';
        return 'other';
    };

    $scope.buildMonthArrays = function (requests) {
        var tot = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
        var pen = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
        var com = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
        var rej = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
        var tc = 0, pc = 0, cc = 0, rc = 0;
        angular.forEach(requests, function (r) {
            if (!r.date_requested) return;
            var raw = r.date_requested;
            var d;
            if (raw instanceof Date) {
                d = raw;
            } else if (typeof raw === 'string' && raw.indexOf('/Date(') !== -1) {
                d = new Date(parseInt(raw.replace('/Date(', '').replace(')/', '')));
            } else {
                d = new Date(raw);
            }
            if (!d || isNaN(d.getTime())) return;
            var m = d.getMonth();
            var sid = parseInt(r.status_id);
            tot[m]++; tc++;
            if (sid === 1) { pen[m]++; pc++; }
            else if (sid === 3) { com[m]++; cc++; }
            else if (sid === 4) { rej[m]++; rc++; }
        });
        return { arrays: [tot, pen, com, rej], counts: [tc, pc, cc, rc] };
    };

    $scope.buildAdminChartArrays = function (requests, residentsMonthlyData) {
        var res = $scope.buildMonthArrays(requests);
        var rd = residentsMonthlyData || [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
        return {
            bardata: res.arrays.concat([rd]),
            piedata: res.counts.concat([rd.reduce(function (a, b) { return a + b; }, 0)])
        };
    };

    $scope.pwScore = function (pw) {
        var s = 0;
        if (/[A-Z]/.test(pw)) s++;
        if (/[a-z]/.test(pw)) s++;
        if (/[0-9]/.test(pw)) s++;
        if (/[!@#$%^&*()\-_=+]/.test(pw)) s++;
        if (pw.length >= 8) s++;
        return s;
    };

    $scope.showWarn = function (field, msg) {
        $scope[field] = msg;
        if ($scope.warningTimeout) clearTimeout($scope.warningTimeout);
        $scope.warningTimeout = setTimeout(function () {
            $scope.$apply(function () {
                $scope[field] = "";
            });
        }, 3000);
    };

    $scope.goLogin = function () {
        $window.location.href = "/MySystem/LoginPage";
    };

    $scope.goRegister = function () {
        $window.location.href = "/MySystem/MySystemRegistration";
    };

    $scope.goTable = function () {
        $window.location.href = "/MySystem/MySystemTable";
    };

    $scope.goDashboard = function () {
        $window.location.href = ($scope.currentRoleId === 1 || $scope.currentRoleId === 2 || $scope.currentRoleId === 3) ? "/MySystem/AdminDashboard" : "/MySystem/MySystemDashboard";
    };
    $scope.goAdminDashboard = function () {
        $window.location.href = "/MySystem/AdminDashboard";
    };

    $scope.goAdminDocMgmt = function () {
        $window.location.href = "/MySystem/AdminDocumentManagement";
    };

    $scope.goAdminTracking = function () {
        $window.location.href = "/MySystem/AdminProcessingTracking";
    };

    $scope.goAdminReports = function () {
        $window.location.href = "/MySystem/AdminReports";
    };

    $scope.goAdminNotifications = function () {
        $window.location.href = "/MySystem/AdminNotifications";
    };

    $scope.goAdminUsers = function () {
        $window.location.href = "/MySystem/AdminUsers";
    };

    $scope.goUserRequest = function () {
        $window.location.href = "/MySystem/UserRequestDocument";
    };

    $scope.goUserTrack = function () {
        $window.location.href = "/MySystem/UserTrackStatus";
    };

    $scope.goUserHistory = function () {
        $window.location.href = "/MySystem/UserHistory";
    };

    $scope.goUserProfile = function () {
        $window.location.href = "/MySystem/UserProfile";
    };

    $scope.logout = function () {
        DB.set("CurrentLoggedInUser", null);
        $window.location.href = "/MySystem/LoginPage";
    };

    $scope.getStatusStyle = function (s) {
        if (!s) return { background: 'rgba(0,0,0,0.06)', color: '#6b7a70' };
        var l = s.toLowerCase();
        if (l.indexOf('pend') !== -1) return { background: 'rgba(245,158,11,0.12)', color: '#d97706' };
        if (l.indexOf('approv') !== -1 || l.indexOf('complet') !== -1 || l.indexOf('releas') !== -1) return { background: 'rgba(61,139,94,0.12)', color: '#3d8b5e' };
        if (l.indexOf('process') !== -1 || l.indexOf('review') !== -1) return { background: 'rgba(59,130,246,0.12)', color: '#3b82f6' };
        if (l.indexOf('reject') !== -1 || l.indexOf('deny') !== -1) return { background: 'rgba(244,63,94,0.12)', color: '#f43f5e' };
        return { background: 'rgba(0,0,0,0.06)', color: '#6b7a70' };
    };

    $scope.getStatusBucket = function (s) {
        return $scope.normalizeStatus(s);
    };

    $scope.getRowBorderStyle = function (s) {
        var map = { Approved: '#059669', Pending: '#d97706', 'Under Review': '#2563eb', Rejected: '#dc2626' };
        return { 'border-left-color': map[$scope.normalizeStatus(s)] || '#ddd8cf' };
    };

    $scope.getStepClass = function (s, i) {
        var l = (s || '').toLowerCase().trim();
        var step = 0;
        if (l === 'pending') step = 0;
        else if (l === 'completed') step = 3;
        else if (l === 'rejected') step = 0;
        return i < step ? 'done' : i === step ? 'current' : '';
    };

    $scope.setFilter = function (val) {
        $scope.trackFilter = val;
        $scope.trackCurrentPage = 1;
    };

    $scope.setSearch = function (val) {
        $scope.trackSearch = val;
        $scope.trackCurrentPage = 1;
    };

    $scope.filteredRequests = function () {
        return ($scope.userRequests || []).filter(function (r) {
            var q = ($scope.trackSearch || '').toLowerCase().trim();
            var bucket = $scope.normalizeStatus(r.status_name);
            var matchesFilter = !$scope.trackFilter || bucket === $scope.trackFilter;
            var matchesSearch = !q ||
                (r.type_name && r.type_name.toLowerCase().indexOf(q) !== -1) ||
                (r.purpose && r.purpose.toLowerCase().indexOf(q) !== -1);
            return matchesFilter && matchesSearch;
        });
    };

    $scope.getRoleStyle = function (r) {
        var m = {
            Admin: { background: 'rgba(61,139,94,0.12)', color: '#3d8b5e' },
            Resident: { background: 'rgba(59,130,246,0.12)', color: '#3b82f6' },
            Staff: { background: 'rgba(245,158,11,0.12)', color: '#d97706' },
            Secretary: { background: 'rgba(139,92,246,0.12)', color: '#8b5cf6' }
        };
        return m[r] || { background: 'rgba(0,0,0,0.06)', color: '#6b7a70' };
    };

    $scope.userCan = {
        processRequests: function () { return [2, 3, 4].indexOf($scope.currentRoleId) > -1; },
        manageDocuments: function () { return [2, 4].indexOf($scope.currentRoleId) > -1; },
        manageUsers: function () { return $scope.currentRoleId === 2; }
    };

    $scope.hasAtSymbol = function (e) { return !e || e.indexOf('@') !== -1; };
    $scope.isValidUsername = function (u) { return !u || /^[a-zA-Z0-9_]+$/.test(u); };
    $scope.isValidContact = function (c) { return !c || /^\d+$/.test(c); };
    $scope.showUsernameWarning = function (u) { return u && !$scope.isValidUsername(u); };
    $scope.showContactWarning = function (c) { return c && !$scope.isValidContact(c); };

    $scope.toggleNotifDropdown = function () {
        $scope.showNotifDropdown = !$scope.showNotifDropdown;
        if ($scope.showNotifDropdown) {
            $scope.loadBellNotifications();
        }
    };

    $scope.closeNotifDropdown = function () {
        $scope.showNotifDropdown = false;
    };

    $scope.loadBellNotifications = function () {
        if (!user) return;
        var getData = ($scope.currentRoleId === 1 || $scope.currentRoleId === 2 || $scope.currentRoleId === 3)
            ? MySystem.getAdminNotifications($scope.currentAdminId || 1)
            : MySystem.getUserNotifications($scope.currentUserId || 0);
        getData.then(function (returnedData) {
            var notifArray = Array.isArray(returnedData.data) ? returnedData.data : (returnedData.data && Array.isArray(returnedData.data.data)) ? returnedData.data.data : [];
            $scope.bellNotifications = notifArray.slice(0, 8);
            $scope.bellNotifications.forEach($scope.fixDate);
            $scope.unreadCount = $scope.bellNotifications.filter(function (n) { return n.is_read === 0; }).length;
        }, function () {
            $scope.bellNotifications = [];
        });
    };

    $scope.markRead = function (n) {
        if (n.is_read !== 0) return;
        var getData = MySystem.markNotificationRead(n.notification_id);
        getData.then(function () {
            n.is_read = 1;
            $scope.unreadCount = $scope.bellNotifications.filter(function (x) { return x.is_read === 0; }).length;
        });
    };

    if (user) {
        $scope.loadBellNotifications();
        $interval($scope.loadBellNotifications, 30000);
    }

    $scope.login = function () {
        if (!$scope.loginEmail || !$scope.loginPassword) {
            Swal.fire("Error", "Please enter your username/email and password.", "error");
            return;
        }
        var getData = MySystem.loginService($scope.loginEmail, $scope.loginPassword);
        getData.then(function (returnedData) {
            var p = (returnedData.data || "").split("|");
            if (p[0].toLowerCase() === "success") {
                var roleId = parseInt(p[1]);
                var userId = parseInt(p[2]);
                var adminId = parseInt(p[3]);
                var fn = p[4] || "";
                var ln = p[5] || "";
                DB.set("CurrentLoggedInUser", { UName: $scope.loginEmail, role_id: roleId, user_id: userId, admin_id: adminId, FName: fn, LName: ln });
                Swal.fire("Welcome Back!", fn + " " + ln, "success").then(function () {
                    $window.location.href = roleId <= 3 ? "/MySystem/AdminDashboard" : "/MySystem/MySystemDashboard";
                });
            } else {
                Swal.fire("Error", returnedData.data, "error");
            }
        }).catch(function () {
            Swal.fire("Error", "Login failed. Please try again.", "error");
        });
    };

    $scope.cancel = function () {
        $scope.loginEmail = "";
        $scope.loginPassword = "";
    };

    $scope.upsertFunc = function () {
        var err = null;
        if (!$scope.FName || !$scope.LName || !$scope.UName || !$scope.Password) {
            err = "Please fill in all required fields.";
        } else if ($scope.FName.length > 18 || $scope.LName.length > 18 || $scope.UName.length > 18 || $scope.Password.length > 18) {
            err = "Each field must not exceed 18 characters.";
        } else if (!$scope.ConfirmPassword) {
            err = "Please confirm your password.";
        } else if ($scope.Password !== $scope.ConfirmPassword) {
            err = "Passwords do not match.";
        } else if (!$scope.PhoneNumber || !/^\d+$/.test($scope.PhoneNumber)) {
            err = "Phone number must contain numbers only.";
        } else if ($scope.PhoneNumber.length !== 10) {
            err = "Phone number must be exactly 10 digits.";
        } else if (!$scope.Email || $scope.Email.indexOf('@') === -1) {
            err = "Email must contain @.";
        } else if ($scope.Email.length > 40) {
            err = "Email must not exceed 40 characters.";
        } else if (!$scope.Address) {
            err = "Please enter your address.";
        } else if ($scope.Address.length > 80) {
            err = "Address must not exceed 80 characters.";
        }
        if (err) {
            Swal.fire("Error", err, "error");
            return;
        }
        var getData = MySystem.upsertService($scope.FName, $scope.LName, $scope.UName, $scope.Password, $scope.PhoneNumber, $scope.Email, $scope.Address);
        getData.then(function (returnedData) {
            if (returnedData.data === "Success") {
                Swal.fire("Saved!", "Registration Successful", "success").then(function () {
                    $window.location.href = "/MySystem/LoginPage";
                });
            } else {
                Swal.fire("Error", returnedData.data, "error");
            }
        });
    };

    $scope.cancelRegistration = function () {
        $scope.FName = "";
        $scope.LName = "";
        $scope.UName = "";
        $scope.Password = "";
        $scope.ConfirmPassword = "";
        $scope.PhoneNumber = "";
        $scope.Email = "";
        $scope.Address = "";
        $scope.phoneNonNumericWarning = false;
    };

    $scope.allowOnlyNumbers = function ($e) {
        var c = $e.which || $e.keyCode;
        if (c === 8 || c === 46 || c === 9 || (c >= 35 && c <= 40)) {
            $scope.phoneNonNumericWarning = false;
            return;
        }
        if (c < 48 || c > 57) {
            $e.preventDefault();
            $scope.phoneNonNumericWarning = true;
            setTimeout(function () {
                $scope.$apply(function () {
                    $scope.phoneNonNumericWarning = false;
                });
            }, 2000);
        } else {
            $scope.phoneNonNumericWarning = false;
        }
    };

    $scope.stripNonNumbers = function () {
        if ($scope.PhoneNumber) {
            var cl = $scope.PhoneNumber.replace(/\D/g, '');
            if (cl !== $scope.PhoneNumber) {
                $scope.PhoneNumber = cl;
                $scope.phoneNonNumericWarning = true;
                setTimeout(function () {
                    $scope.$apply(function () {
                        $scope.phoneNonNumericWarning = false;
                    });
                }, 2000);
            }
        }
    };

    $scope.blockNonNumericPaste = function ($e) {
        if (/\D/.test(($e.clipboardData || $window.clipboardData).getData('text'))) {
            $e.preventDefault();
            $scope.phoneNonNumericWarning = true;
            setTimeout(function () {
                $scope.$apply(function () {
                    $scope.phoneNonNumericWarning = false;
                });
            }, 2000);
        }
    };

    $scope.validateProcessingDays = function () {
        var v = $scope.newTypeDays;
        if (!v) { $scope.processingDaysWarning = ""; return; }
        if (/[a-zA-Z]/.test(v)) {
            $scope.showWarn('processingDaysWarning', "⚠️ Only numbers, hyphens (-), and spaces are allowed.");
            $scope.newTypeDays = v.replace(/[a-zA-Z]/g, '');
        } else {
            $scope.newTypeDays = v.replace(/[^0-9\-\s]/g, '');
        }
        if ($scope.newTypeDays.length > 20) {
            $scope.newTypeDays = $scope.newTypeDays.substring(0, 20);
            $scope.showWarn('processingDaysWarning', "⚠️ Maximum 20 characters allowed.");
        }
    };

    $scope.checkProcessingDaysKey = function ($e) {
        var c = $e.which || $e.keyCode;
        var ok = (c >= 48 && c <= 57) || c === 45 || c === 32 || c === 8 || c === 46 || c === 9 || c === 13 || (c >= 37 && c <= 40);
        if (!ok) {
            $e.preventDefault();
            $scope.showWarn('processingDaysWarning', "⚠️ Only numbers, hyphens (-), and spaces are allowed.");
        }
    };

    $scope.checkProcessingDaysPaste = function ($e) {
        if (/[a-zA-Z]/.test(($e.clipboardData || window.clipboardData).getData('text'))) {
            $e.preventDefault();
            $scope.showWarn('processingDaysWarning', "⚠️ Cannot paste letters.");
        }
    };

    $scope.validateFee = function () {
        var v = $scope.newTypeFee;
        if (!v) { $scope.feeWarning = ""; return; }
        if (/[a-zA-Z]/.test(v)) {
            $scope.showWarn('feeWarning', "⚠️ Only numbers, hyphens (-), and spaces are allowed.");
            $scope.newTypeFee = v.replace(/[a-zA-Z]/g, '');
        } else {
            $scope.newTypeFee = v.replace(/[^0-9\-\s]/g, '');
        }
        if ($scope.newTypeFee.length > 20) {
            $scope.newTypeFee = $scope.newTypeFee.substring(0, 20);
            $scope.showWarn('feeWarning', "⚠️ Maximum 20 characters allowed.");
        }
    };

    $scope.checkFeeKey = function ($e) {
        var c = $e.which || $e.keyCode;
        var ok = (c >= 48 && c <= 57) || c === 45 || c === 32 || c === 8 || c === 46 || c === 9 || c === 13 || (c >= 37 && c <= 40);
        if (!ok) {
            $e.preventDefault();
            $scope.showWarn('feeWarning', "⚠️ Only numbers, hyphens (-), and spaces are allowed.");
        }
    };

    $scope.checkFeePaste = function ($e) {
        if (/[a-zA-Z]/.test(($e.clipboardData || window.clipboardData).getData('text'))) {
            $e.preventDefault();
            $scope.showWarn('feeWarning', "⚠️ Cannot paste letters.");
        }
    };

    $scope.onlyDigits = function (e) {
        if (!/[0-9]/.test(String.fromCharCode(e.which))) e.preventDefault();
    };

    $scope.validateTypeName = function () {
        if ($scope.newTypeName) {
            $scope.newTypeName = $scope.newTypeName.replace(/[^a-zA-Z0-9\s\-]/g, '').substring(0, 40);
        }
    };

    $scope.validateDescription = function () {
        if ($scope.newTypeDesc) {
            $scope.newTypeDesc = $scope.newTypeDesc.replace(/[^a-zA-Z0-9\s\-\,\.]/g, '').substring(0, 60);
        }
    };

    $scope.validateRequirements = function () {
        if ($scope.newTypeReqs) {
            $scope.newTypeReqs = $scope.newTypeReqs.replace(/[^a-zA-Z0-9\s\-\,\.]/g, '').substring(0, 60);
        }
    };

    $scope.checkPasswordStrength = function () {
        $scope.pwStrength = $scope.pwScore($scope.Password || '');
    };

    $scope.checkEditPasswordStrength = function () {
        $scope.editPwStrength = $scope.pwScore($scope.editNewPassword || '');
    };

    $scope.hasSpecialChar = function (p) { return /[!@#$%^&*()\-_=+]/.test(p || ''); };
    $scope.hasUppercase = function (p) { return /[A-Z]/.test(p || ''); };
    $scope.hasLowercase = function (p) { return /[a-z]/.test(p || ''); };
    $scope.hasNumber = function (p) { return /[0-9]/.test(p || ''); };
    $scope.hasMinLength = function (p) { return (p || '').length >= 12; };
    $scope.strengthColor = function (c) { return c ? '#22c55e' : '#ef4444'; };

    $scope.barColor = function (i) {
        var barColors = ['#ef4444', '#f59e0b', '#3b82f6', '#22c55e', '#22c55e'];
        return $scope.pwStrength >= (i + 1) ? barColors[i] : '#d4cfc4';
    };

    $scope.editBarColor = function (i) {
        var barColors = ['#ef4444', '#f59e0b', '#3b82f6', '#22c55e', '#22c55e'];
        return $scope.editPwStrength >= (i + 1) ? barColors[i] : '#d4cfc4';
    };

    $scope.chartReady = false;
    // Bar Graph
    $scope.loadDashStats = function () {
        $scope.barseries = ['Total Requests', 'Pending', 'Completed', 'Rejected', 'Residents'];
        $scope.pielabels = ['Total Requests', 'Pending', 'Completed', 'Rejected', 'Residents'];
        $scope.chartColors = ['#10b981', '#f59e0b', '#3b82f6', '#ef4444', '#FB7185'];

        var getData = MySystem.getDashboardStats();
        getData.then(function (returnedData) {
            var s = returnedData.data && returnedData.data.data ? returnedData.data.data : returnedData.data || {};
            $scope.dashStats = {
                total: s.total || 0,
                pending: s.pending || 0,
                completed: s.completed || 0,
                rejected: s.rejected || 0,
                residents: s.residents || 0
            };
            $scope.$evalAsync(function () {
                $scope.piedata = [s.total || 0, s.pending || 0, s.completed || 0, s.rejected || 0, s.residents || 0];
                $scope.piedata = [s.total || 0, s.pending || 0, s.completed || 0, s.rejected || 0, s.residents || 0];
                var getData2 = MySystem.getAllRequests();
                getData2.then(function (returnedData2) {
                    var reqs = Array.isArray(returnedData2.data) ? returnedData2.data
                        : (returnedData2.data && Array.isArray(returnedData2.data.data)) ? returnedData2.data.data : [];
                    reqs.forEach($scope.fixDate);
                    var result = $scope.buildMonthArrays(reqs);
                    var getData3 = MySystem.getResidentRegistrationsByMonth();
                    getData3.then(function (returnedData3) {
                        var raw = returnedData3.data;
                        var rd;
                        if (raw && Array.isArray(raw.data) && raw.data.length === 12) {
                            rd = raw.data;
                        } else if (Array.isArray(raw) && raw.length === 12) {
                            rd = raw;
                        } else {
                            rd = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
                        }

                        // Build bar from live tbl_dashboardstats instead of raw requests
                        var curMonth = new Date().getMonth();
                        var liveTotal = new Array(12).fill(0);
                        var livePending = new Array(12).fill(0);
                        var liveCompleted = new Array(12).fill(0);
                        var liveRejected = new Array(12).fill(0);
                        liveTotal[curMonth] = s.total || 0;
                        livePending[curMonth] = s.pending || 0;
                        liveCompleted[curMonth] = s.completed || 0;
                        liveRejected[curMonth] = s.rejected || 0;

                        $scope.bardata = [liveTotal, livePending, liveCompleted, liveRejected, rd];
                        $scope.chartReady = true;
                    }).catch(function () {
                        $scope.bardata = result.arrays.concat([[0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]]);
                        $scope.chartReady = true;
                    });
                });
            });
        }).catch(function () {
            $scope.dashStats = { total: 0, pending: 0, completed: 0, rejected: 0, residents: 0 };
        });

        var getData = MySystem.getAllRequests();
        getData.then(function (returnedData) {
            var reqs = Array.isArray(returnedData.data) ? returnedData.data
                : (returnedData.data && Array.isArray(returnedData.data.data)) ? returnedData.data.data : [];
            reqs.forEach($scope.fixDate);
            reqs.forEach(function (req) {
                if (req.date_requested && !(req.date_requested instanceof Date))
                    req.date_requested = new Date(req.date_requested);
            });
            $scope.allRecentRequests = reqs;
            $scope.currentPage = 1;
            $scope.pageSize = 5;
            $scope.recentAdminRequests = reqs.slice(0, 5);

            $scope.totalPages = function () {
                return Math.ceil($scope.allRecentRequests.length / $scope.pageSize);
            };

            $scope.goToPage = function (p) {
                if (p < 1 || p > $scope.totalPages()) return;
                $scope.currentPage = p;
                var start = (p - 1) * $scope.pageSize;
                $scope.recentAdminRequests = $scope.allRecentRequests.slice(start, start + $scope.pageSize);
            };

            $scope.nextPage = function () { $scope.goToPage($scope.currentPage + 1); };
            $scope.prevPage = function () { $scope.goToPage($scope.currentPage - 1); };

        }).catch(function () {
            $scope.recentAdminRequests = [];
        });
    };

    $scope.computeUrgencyAndAvg = function () {
        if (!$scope.cardDashboardData) return;
        var pending = 0;
        angular.forEach($scope.cardDashboardData, function (card) {
            var name = (card.StatusName || '').toLowerCase();
            if (name.indexOf('pending') !== -1) {
                pending += parseInt(card.StatusCount) || 0;
            }
        });
        $scope.pendingUrgencyCount = pending;
    };

    $scope.exportDashboardCSV = function () {
        var rows = $scope.allRecentRequests || $scope.recentAdminRequests;
        if (!rows || rows.length === 0) {
            Swal.fire('No Data', 'There are no requests to export.', 'info');
            return;
        }
        var headers = ['Full Name', 'Username', 'Document Type', 'Date Requested', 'Status'];
        var lines = [headers.join(',')];
        angular.forEach(rows, function (r) {
            var date = r.date_requested ? new Date(r.date_requested).toLocaleDateString() : '';
            lines.push([
                '"' + (r.full_name || '') + '"',
                '"' + (r.username || '') + '"',
                '"' + (r.type_name || '') + '"',
                '"' + date + '"',
                '"' + (r.status_name || '') + '"'
            ].join(','));
        });
        var blob = new Blob([lines.join('\n')], { type: 'text/csv' });
        var url = URL.createObjectURL(blob);
        var a = document.createElement('a');
        a.href = url; a.download = 'requests_export.csv'; a.click();
        URL.revokeObjectURL(url);
    };

    $scope.onGlobalSearch = function () {
        var q = ($scope.globalSearch || '').toLowerCase();
        if (!q) {
            $scope.recentAdminRequests = ($scope.allRecentRequests || []).slice(
                ($scope.currentPage - 1) * $scope.pageSize,
                $scope.currentPage * $scope.pageSize
            );
            return;
        }
        $scope.recentAdminRequests = ($scope.allRecentRequests || []).filter(function (r) {
            return (r.full_name || '').toLowerCase().indexOf(q) !== -1 ||
                (r.username || '').toLowerCase().indexOf(q) !== -1 ||
                (r.type_name || '').toLowerCase().indexOf(q) !== -1 ||
                (r.status_name || '').toLowerCase().indexOf(q) !== -1;
        });
    };

    $scope.forceRefreshStats = function () {
        Swal.fire({ title: 'Refreshing...', text: 'Updating dashboard statistics', allowOutsideClick: false, didOpen: function () { Swal.showLoading(); } });
        var getData = MySystem.getDashboardStats();
        getData.then(function (returnedData) {
            var s = returnedData.data && returnedData.data.data ? returnedData.data.data : returnedData.data || {};
            $scope.dashStats = {
                total: s.total || 0,
                pending: s.pending || 0,
                completed: s.completed || 0,
                rejected: s.rejected || 0,
                residents: s.residents || 0
            };
            var getData = MySystem.getAllRequests();
            getData.then(function (returnedData) {
                var reqs = returnedData.data || [];
                var getData = MySystem.getResidentRegistrationsByMonth();
                getData.then(function (returnedData) {
                    var result = $scope.buildAdminChartArrays(reqs, returnedData.data || []);
                    $scope.bardata = result.bardata;
                    $scope.recentAdminRequests = reqs.slice(0, 14);
                    Swal.fire('Refreshed!', 'Dashboard stats updated successfully.', 'success');
                });
            });
        }).catch(function () {
            Swal.fire('Error', 'Failed to refresh dashboard stats.', 'error');
        });
    };


    $scope.manualRefreshUserDashboard = function () {
        Swal.fire({ title: 'Refreshing...', text: 'Updating your dashboard', allowOutsideClick: false, didOpen: function () { Swal.showLoading(); } });

        $scope.getResidentCardStats();

        var getData = MySystem.getUserDashboardStats($scope.currentUserId);
        getData.then(function (returnedData) {
            var s = returnedData.data && returnedData.data.data ? returnedData.data.data : returnedData.data || {};
            if (s) {
                $scope.userDashStats = {
                    myRequests: s.myRequests || 0,
                    pending: s.pending || 0,
                    completed: s.completed || 0,
                    rejected: s.rejected || 0
                };
            }

            $scope.getResidentChartData();

            Swal.fire('Refreshed!', 'Dashboard updated successfully.', 'success');
        }).catch(function () {
            Swal.fire('Error', 'Failed to refresh dashboard.', 'error');
        });
    };

    $scope.loadDocumentTypes = function () {
        var getData = MySystem.getDocumentTypes();
        getData.then(function (returnedData) {
            var d = returnedData.data;
            $scope.documentTypes = Array.isArray(d) ? d : (d && Array.isArray(d.data)) ? d.data : [];
        }, function () {
            $scope.documentTypes = [];
        });
    };

    $scope.selectDocType = function (dt) {
        $scope.selectedDocType = dt;
    };

    $scope.submitRequest = function () {
        if (!$scope.selectedDocType) { Swal.fire("Error", "Please select a document type.", "error"); return; }
        if (!$scope.requestPurpose) { Swal.fire("Error", "Please enter the purpose.", "error"); return; }
        if ($scope.requestPurpose.length > 200) { Swal.fire("Error", "Purpose must not exceed 200 characters.", "error"); return; }
        if (!$scope.currentUserId) { Swal.fire("Error", "Please log in first.", "error"); $window.location.href = "/MySystem/LoginPage"; return; }
        var getData = MySystem.submitDocumentRequest($scope.currentUserId, $scope.selectedDocType.doc_type_id, $scope.requestPurpose);
        getData.then(function (returnedData) {
            if (returnedData.data === "Success") {
                Swal.fire("Submitted!", "Your document request has been submitted.", "success").then(function () {
                    $scope.selectedDocType = null;
                    $scope.requestPurpose = "";
                    $window.location.href = "/MySystem/UserTrackStatus";
                });
            } else {
                Swal.fire("Error", returnedData.data, "error");
            }
        });
    };

    $scope.initResidentPages = function () {
        if ($scope.currentUserId) {
            $scope.loadUserRequests();
        } else {
            Swal.fire("Error", "Please log in first.", "error").then(function () {
                $window.location.href = "/MySystem/LoginPage";
            });
        }
    };

    $scope.loadUserRequests = function () {
        if (!$scope.currentUserId) return;
        var getData = MySystem.getUserRequests($scope.currentUserId);
        getData.then(function (returnedData) {
            var d = returnedData.data;
            $scope.userRequests = Array.isArray(d) ? d : (d && Array.isArray(d.data)) ? d.data : [];
            $scope.userRequests.forEach($scope.fixDate);
            $scope.userRequests.forEach(function (req) {
                if (req.date_requested && !(req.date_requested instanceof Date)) {
                    req.date_requested = new Date(req.date_requested);
                }
            });
            if (!$scope.$$phase) $scope.$applyAsync();
        }).catch(function () {
            $scope.userRequests = [];
        });
    };

    $scope.loadUserProfile = function () {
        if (!$scope.currentUserId) { $window.location.href = "/MySystem/LoginPage"; return; }
        var getData = MySystem.getUserProfile($scope.currentUserId);
        getData.then(function (returnedData) {
            var d = returnedData.data && returnedData.data.data ? returnedData.data.data : returnedData.data || {};
            $scope.userProfile = d;
            $scope.editUsername = d.username || "";
            $scope.editEmail = d.email || "";
            $scope.editContact = d.contact || "";
            if (d.created_at) $scope.fixDate($scope.userProfile);
        }, function () {
            $scope.userProfile = {};
        });
    };

    $scope.saveProfile = function () {
        var err = null;
        if (!$scope.editUsername || $scope.editUsername.length < 3) {
            err = "Username must be at least 3 characters.";
        } else if ($scope.editUsername.length > 18) {
            err = "Username must not exceed 18 characters.";
        } else if (!$scope.editEmail || $scope.editEmail.indexOf('@') === -1) {
            err = "Please enter a valid email.";
        } else if ($scope.editEmail.length > 40) {
            err = "Email must not exceed 40 characters.";
        } else if ($scope.editContact && $scope.editContact.length > 15) {
            err = "Contact must not exceed 15 characters.";
        } else if ($scope.editNewPassword && $scope.editNewPassword.length < 6) {
            err = "New password must be at least 6 characters.";
        } else if ($scope.editNewPassword && $scope.editNewPassword.length > 18) {
            err = "Password must not exceed 18 characters.";
        } else if ($scope.editNewPassword && $scope.editNewPassword !== $scope.editConfirmPassword) {
            err = "Passwords do not match.";
        }
        if (err) { Swal.fire("Error", err, "error"); return; }
        var getData = MySystem.updateUserProfile($scope.currentUserId, $scope.editUsername, $scope.editEmail, $scope.editContact, $scope.editNewPassword || "");
        getData.then(function (returnedData) {
            if (returnedData.data === "Success") {
                var u = DB.getOne("CurrentLoggedInUser");
                if (u) {
                    u.UName = $scope.editUsername;
                    DB.set("CurrentLoggedInUser", u);
                }
                $scope.editNewPassword = "";
                $scope.editConfirmPassword = "";
                Swal.fire("Saved!", "Profile updated successfully.", "success");
                $scope.loadUserProfile();
            } else {
                Swal.fire("Error", returnedData.data, "error");
            }
        });
    };

    $scope.loadUserNotifications = function () {
        if (!$scope.currentUserId) return;
        var getData = MySystem.getUserNotifications($scope.currentUserId);
        getData.then(function (returnedData) {
            var d = returnedData.data;
            $scope.userNotifications = Array.isArray(d) ? d : (d && Array.isArray(d.data)) ? d.data : [];
            $scope.userNotifications.forEach($scope.fixDate);
        }, function () {
            $scope.userNotifications = [];
        });
    };

    $scope.refreshAdminTracking = function () {
        $scope.loadAllRequests();
        $scope.loadStatuses();
    };

    $scope.loadAllRequests = function () {
        var getData = MySystem.getAllRequests();
        getData.then(function (returnedData) {
            var d = returnedData.data;
            $scope.allRequests = Array.isArray(d) ? d : (d && Array.isArray(d.data)) ? d.data : [];
            $scope.allRequests.forEach($scope.fixDate);
        }).catch(function () {
            $scope.allRequests = [];
        });
    };

    $scope.loadStatuses = function () {
        var getData = MySystem.getRequestStatuses();
        getData.then(function (returnedData) {
            var d = returnedData.data;
            var rawStatuses = Array.isArray(d) ? d : (d && Array.isArray(d.data)) ? d.data : [];
            $scope.allStatuses = rawStatuses.filter(function (s) {
                return s.status_name !== 'Registered Users';
            });
        }, function () {
            $scope.allStatuses = [];
        });
    };

    $scope.selectRequest = function (req) {
        $scope.selectedRequestId = req.request_id;
        $scope.selectedRequest = req;
        $scope.newStatusId = req.status_id;
        $scope.newRemarks = req.remarks || "";
    };

    $scope.updateStatus = function () {
        if (!$scope.selectedRequestId) { Swal.fire("Error", "Please select a request first.", "error"); return; }
        if (!$scope.newStatusId) { Swal.fire("Error", "Please select a status.", "error"); return; }
        if ($scope.newRemarks && $scope.newRemarks.length > 200) { Swal.fire("Error", "Remarks must not exceed 200 characters.", "error"); return; }
        var getData = MySystem.updateRequestStatus($scope.selectedRequestId, $scope.newStatusId, $scope.newRemarks, $scope.currentAdminId);
        getData.then(function (returnedData) {
            if (returnedData.data === "Success") {
                Swal.fire("Updated!", "Request status updated and resident notified.", "success");
                $scope.selectedRequestId = null;
                $scope.selectedRequest = null;
                $scope.newStatusId = null;
                $scope.newRemarks = "";
                $scope.loadAllRequests();
                $scope.loadDashStats();
            } else {
                Swal.fire("Error", returnedData.data, "error");
            }
        });
    };

    $scope.deleteRequest = function (id) {
        if (!id) { Swal.fire("Error", "No request selected.", "error"); return; }
        Swal.fire({
            title: "Delete this request?",
            text: "This action cannot be undone!",
            icon: "warning",
            showCancelButton: true,
            confirmButtonText: "Yes, delete it"
        }).then(function (result) {
            if (result.isConfirmed) {
                var getData = MySystem.deleteRequest(id);
                getData.then(function (returnedData) {
                    if (returnedData.data === "Success") {
                        Swal.fire("Deleted!", "The request has been deleted.", "success");
                        $scope.selectedRequestId = null;
                        $scope.selectedRequest = null;
                        $scope.newStatusId = null;
                        $scope.newRemarks = "";
                        $scope.loadAllRequests();
                        $scope.loadDashStats();
                    } else {
                        Swal.fire("Error", returnedData.data, "error");
                    }
                }, function () {
                    Swal.fire("Error", "Failed to delete request.", "error");
                });
            }
        });
    };

    $scope.approveRequest = function (id) {
        Swal.fire({
            title: "Approve this request?",
            text: "Resident will be notified.",
            icon: "question",
            showCancelButton: true,
            confirmButtonText: "Yes, Approve"
        }).then(function (result) {
            if (result.isConfirmed) {
                var getData = MySystem.approveRequest(id, $scope.currentAdminId || 1);
                getData.then(function (returnedData) {
                    if (returnedData.data === "Success") {
                        Swal.fire("Approved!", "Request approved and resident notified.", "success");
                        $scope.loadAllRequests();
                        $scope.loadDashStats();
                    } else {
                        Swal.fire("Error", returnedData.data, "error");
                    }
                });
            }
        });
    };

    $scope.loadAllDocTypes = function () {
        var getData = MySystem.getDocumentTypes();
        getData.then(function (returnedData) {
            var d = returnedData.data;
            $scope.allDocTypes = Array.isArray(d) ? d : (d && Array.isArray(d.data)) ? d.data : [];
        }, function () {
            $scope.allDocTypes = [];
        });
    };

    $scope.addDocType = function () {
        if (!$scope.newTypeName || !$scope.newTypeDesc || !$scope.newTypeReqs || !$scope.newTypeDays || !$scope.newTypeFee) {
            Swal.fire("Error", "Please fill in all required fields.", "error"); return;
        }
        if ($scope.newTypeName.length > 80 || $scope.newTypeDesc.length > 200 || $scope.newTypeReqs.length > 200) {
            Swal.fire("Error", "Field length exceeded.", "error"); return;
        }
        if (!/^[0-9\-\s]+$/.test($scope.newTypeDays)) {
            Swal.fire("Error", "Processing days must be numbers or range (e.g., 2-3).", "error"); return;
        }
        if (!/^[0-9\-\s]+$/.test($scope.newTypeFee)) {
            Swal.fire("Error", "Fee must be numbers or range (e.g., 50-100) or 0.", "error"); return;
        }
        var getData = MySystem.addDocumentType($scope.currentAdminId, $scope.newTypeName, $scope.newTypeDesc, $scope.newTypeReqs, $scope.newTypeDays, $scope.newTypeFee);
        getData.then(function (returnedData) {
            if (returnedData.data === "Success") {
                Swal.fire("Saved!", "Document type added successfully.", "success");
                $scope.newTypeName = "";
                $scope.newTypeDesc = "";
                $scope.newTypeReqs = "";
                $scope.newTypeDays = "";
                $scope.newTypeFee = "";
                $scope.loadAllDocTypes();
            } else {
                Swal.fire("Error", returnedData.data, "error");
            }
        });
    };

    $scope.removeDocType = function (id) {
        Swal.fire({
            title: "Delete this document type?",
            text: "This will permanently delete the document type.",
            icon: "warning",
            showCancelButton: true,
            confirmButtonText: "Yes, delete it permanently",
            confirmButtonColor: "#dc2626"
        }).then(function (result) {
            if (result.isConfirmed) {
                var getData = MySystem.deleteDocumentType(id);
                getData.then(function (returnedData) {
                    if (returnedData.data.success) {
                        Swal.fire("Deleted!", returnedData.data.message, "success");
                        $scope.loadAllDocTypes();
                    } else {
                        Swal.fire("Error", returnedData.data.message, "error");
                    }
                }).catch(function () {
                    Swal.fire("Error", "Failed to delete document type", "error");
                });
            }
        });
    };

    $scope.loadReports = function () {
        var getData = MySystem.getReports($scope.currentAdminId || 1);
        getData.then(function (returnedData) {
            $scope.reportsList = Array.isArray(returnedData.data) ? returnedData.data : (returnedData.data && Array.isArray(returnedData.data.data)) ? returnedData.data.data : [];
            $scope.reportsList.forEach(function (r) {
                $scope.fixDate(r);
                if (r.date_from && typeof r.date_from === 'string' && r.date_from.indexOf('/Date(') !== -1)
                    r.date_from = new Date(parseInt(r.date_from.replace('/Date(', '').replace(')/', '')));
                if (r.date_to && typeof r.date_to === 'string' && r.date_to.indexOf('/Date(') !== -1)
                    r.date_to = new Date(parseInt(r.date_to.replace('/Date(', '').replace(')/', '')));
            });
        }, function () {
            $scope.reportsList = [];
        });
    };

    $scope.generateReport = function () {
        if (!$scope.reportDateFrom || !$scope.reportDateTo) { Swal.fire("Error", "Please select a date range.", "error"); return; }
        if (new Date($scope.reportDateFrom) > new Date($scope.reportDateTo)) { Swal.fire("Error", "Date From must be before Date To.", "error"); return; }
        var getData = MySystem.generateReport($scope.currentAdminId, $scope.reportType, $scope.reportDateFrom, $scope.reportDateTo);
        getData.then(function (returnedData) {
            if (returnedData.data === "Success") {
                Swal.fire("Generated!", "Report saved.", "success");
                $scope.loadReports();
            } else {
                Swal.fire("Error", returnedData.data, "error");
            }
        });
    };

    $scope.startEditReport = function (r) {
        $scope.editingReport = r.report_id;
        $scope.editReportContent = r.content;
    };
    $scope.reportSearchQuery = "";
    $scope.reportCurrentPage = 1;
    $scope.reportPageSize = 5;

    $scope.filteredReports = function () {
        if (!$scope.reportSearchQuery) return $scope.reportsList;
        var q = $scope.reportSearchQuery.toLowerCase();
        return ($scope.reportsList || []).filter(function (r) {
            return (r.report_type && r.report_type.toLowerCase().indexOf(q) !== -1) ||
                (r.content && r.content.toLowerCase().indexOf(q) !== -1);
        });
    };

    $scope.pagedReports = function () {
        var filtered = $scope.filteredReports();
        var start = ($scope.reportCurrentPage - 1) * $scope.reportPageSize;
        return filtered.slice(start, start + $scope.reportPageSize);
    };

    $scope.reportTotalPages = function () {
        return Math.max(1, Math.ceil($scope.filteredReports().length / $scope.reportPageSize));
    };

    $scope.reportPageRange = function () {
        var pages = [];
        for (var i = 1; i <= $scope.reportTotalPages(); i++) pages.push(i);
        return pages;
    };

    $scope.reportGoToPage = function (p) {
        if (p < 1 || p > $scope.reportTotalPages()) return;
        $scope.reportCurrentPage = p;
    };

    $scope.reportNextPage = function () { $scope.reportGoToPage($scope.reportCurrentPage + 1); };
    $scope.reportPrevPage = function () { $scope.reportGoToPage($scope.reportCurrentPage - 1); };

    $scope.cancelReportEdit = function () {
        $scope.editingReport = null;
        $scope.editReportContent = "";
    };

    $scope.saveReportEdit = function (id) {
        if (!$scope.editReportContent) { Swal.fire("Error", "Content cannot be empty.", "error"); return; }
        var getData = MySystem.updateReport(id, $scope.editReportContent);
        getData.then(function (returnedData) {
            if (returnedData.data === "Success") {
                Swal.fire("Updated!", "Report updated.", "success");
                $scope.cancelReportEdit();
                $scope.loadReports();
            } else {
                Swal.fire("Error", returnedData.data, "error");
            }
        });
    };

    $scope.deleteReport = function (id) {
        Swal.fire({
            title: "Delete this report?",
            icon: "warning",
            showCancelButton: true,
            confirmButtonText: "Yes, delete"
        }).then(function (result) {
            if (result.isConfirmed) {
                var getData = MySystem.deleteReport(id);
                getData.then(function (returnedData) {
                    if (returnedData.data === "Success") {
                        Swal.fire("Deleted!", "Report deleted.", "success");
                        $scope.loadReports();
                    } else {
                        Swal.fire("Error", returnedData.data, "error");
                    }
                });
            }
        });
    };

    $scope.checkForNewResidents = function () {
        if (!$scope.currentUserId) return;
        var lastCheck = localStorage.getItem('lastResidentCheck_' + $scope.currentUserId);
        var now = new Date().getTime();
        var getData = MySystem.getAllUsersList();
        getData.then(function (returnedData) {
            var users = Array.isArray(returnedData.data) ? returnedData.data : (returnedData.data && Array.isArray(returnedData.data.data)) ? returnedData.data.data : [];
            var recentUsers = users.filter(function (user) {
                if (!user.created_at) return false;
                var createdDate = new Date(user.created_at);
                var lastCheckDate = lastCheck ? new Date(parseInt(lastCheck)) : new Date(now - 24 * 60 * 60 * 1000);
                return createdDate > lastCheckDate && user.role_id === 4;
            });
            if (recentUsers.length > 0) {
                $scope.newResidentCount = recentUsers.length;
                $scope.showNewResidentCard = true;
                $scope.newCardVisible = true;
                setTimeout(function () {
                    $scope.$apply(function () {
                        $scope.newCardVisible = false;
                    });
                }, 30000);
            }
        });
    };

    $scope.acknowledgeNewResident = function () {
        localStorage.setItem('lastResidentCheck_' + $scope.currentUserId, new Date().getTime());
        $scope.newCardVisible = false;
        setTimeout(function () {
            $scope.$apply(function () {
                $scope.showNewResidentCard = false;
                $scope.newResidentCount = 0;
            });
            Swal.fire({
                icon: 'success',
                title: 'Acknowledged!',
                text: 'You\'ve acknowledged the new resident registration.',
                timer: 1500,
                showConfirmButton: false
            });
        }, 300);
    };

    $scope.loadAllUsers = function () {
        var getData = MySystem.getAllUsersList();
        getData.then(function (returnedData) {
            $scope.allUsersList = Array.isArray(returnedData.data) ? returnedData.data : (returnedData.data && Array.isArray(returnedData.data.data)) ? returnedData.data.data : [];
            $scope.allUsersList.forEach($scope.fixDate);
        }, function () {
            $scope.allUsersList = [];
        });
    };

    $scope.loadAllUsersWithRoles = function () {
        var getData = MySystem.getAllUsersWithRoles();
        getData.then(function (returnedData) {
            $scope.allUsers = Array.isArray(returnedData.data) ? returnedData.data : (returnedData.data && Array.isArray(returnedData.data.data)) ? returnedData.data.data : [];
        });
    };

    $scope.deleteUser = function (uid, uname) {
        Swal.fire({
            title: 'Delete User?',
            text: 'Are you sure you want to delete user "' + uname + '"?',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonText: 'Yes, delete it',
            confirmButtonColor: '#dc2626'
        }).then(function (result) {
            if (result.isConfirmed) {
                var getData = MySystem.deleteUser(uid, $scope.currentAdminId);
                getData.then(function (returnedData) {
                    if (returnedData.data === "Success") {
                        Swal.fire('Deleted!', 'User has been deleted.', 'success');
                        $scope.loadAllUsers();
                    } else {
                        Swal.fire('Error', returnedData.data, 'error');
                    }
                });
            }
        });
    };

    $scope.updateUserRole = function (uid, rid) {
        if (!rid) return;
        Swal.fire({
            title: 'Change User Role?',
            text: "This will update the user's access level",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonText: 'Yes, change it'
        }).then(function (result) {
            if (result.isConfirmed) {
                var getData = MySystem.changeUserRole(uid, rid, $scope.currentAdminId);
                getData.then(function (returnedData) {
                    if (returnedData.data === "Success") {
                        Swal.fire('Updated!', 'User role has been changed.', 'success');
                        $scope.loadAllUsersWithRoles();
                    } else {
                        Swal.fire('Error', returnedData.data, 'error');
                    }
                });
            }
        });
    };

    $scope.updateUserRoleFromList = function (uid, rid) {
        if (!rid) return;
        Swal.fire({
            title: 'Change User Role?',
            text: "This will update the user's access level",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonText: 'Yes, change it'
        }).then(function (result) {
            if (result.isConfirmed) {
                var getData = MySystem.changeUserRole(uid, rid, $scope.currentAdminId);
                getData.then(function (returnedData) {
                    if (returnedData.data === "Success") {
                        Swal.fire('Updated!', 'User role has been changed.', 'success');
                        $scope.loadAllUsers();
                    } else {
                        Swal.fire('Error', returnedData.data, 'error');
                    }
                });
            }
        });
    };

    $scope.openAddUserModal = function () {
        $scope.showAddUserModal = true;
        $scope.newUser = {};
    };

    $scope.closeAddUserModal = function () {
        $scope.showAddUserModal = false;
        $scope.newUser = {};
    };

    $scope.addNewUser = function () {
        var u = $scope.newUser;
        if (!u || !u.firstName || !u.lastName || !u.username || !u.email || !u.roleId || !u.password) {
            Swal.fire("Error", "Please fill in all required fields.", "error"); return;
        }
        if (u.password !== u.confirmPassword) {
            Swal.fire("Error", "Passwords do not match.", "error"); return;
        }
        if (u.password.length < 6) {
            Swal.fire("Error", "Password must be at least 6 characters.", "error"); return;
        }
        var getData = MySystem.addUserByAdmin(u.firstName, u.lastName, u.username, u.email, u.contact || "", u.password, u.roleId, $scope.currentAdminId);
        getData.then(function (returnedData) {
            if (returnedData.data === "Success") {
                Swal.fire("Success!", "User has been added successfully.", "success");
                $scope.newUser = {};
                $scope.loadAllUsers();
            } else {
                Swal.fire("Error", returnedData.data, "error");
            }
        });
    };

    $scope.addNewUserFromModal = function () {
        var u = $scope.newUser;
        if (!u || !u.firstName || !u.lastName || !u.username || !u.email || !u.roleId || !u.password) {
            Swal.fire("Error", "Please fill in all required fields.", "error"); return;
        }
        if (u.password !== u.confirmPassword) {
            Swal.fire("Error", "Passwords do not match.", "error"); return;
        }
        if (u.password.length < 6) {
            Swal.fire("Error", "Password must be at least 6 characters.", "error"); return;
        }
        var getData = MySystem.addUserByAdmin(u.firstName, u.lastName, u.username, u.email, u.contact || "", u.password, u.roleId, $scope.currentAdminId);
        getData.then(function (returnedData) {
            if (returnedData.data === "Success") {
                Swal.fire("Success!", "User has been added successfully.", "success");
                $scope.closeAddUserModal();
                $scope.loadAllUsers();
            } else {
                Swal.fire("Error", returnedData.data, "error");
            }
        });
    };

    $scope.validateFirstName = function () {
        if ($scope.newUser && $scope.newUser.firstName) {
            $scope.newUser.firstName = $scope.newUser.firstName.replace(/[^a-zA-Z\s]/g, '').substring(0, 50);
        }
    };

    $scope.validateLastName = function () {
        if ($scope.newUser && $scope.newUser.lastName) {
            $scope.newUser.lastName = $scope.newUser.lastName.replace(/[^a-zA-Z\s]/g, '').substring(0, 50);
        }
    };

    $scope.validateUsername = function () {
        if ($scope.newUser && $scope.newUser.username) {
            $scope.newUser.username = $scope.newUser.username.replace(/[^a-zA-Z0-9_]/g, '').substring(0, 50);
        }
    };

    $scope.validateEmail = function () {
        if ($scope.newUser && $scope.newUser.email && $scope.newUser.email.length > 100) {
            $scope.newUser.email = $scope.newUser.email.substring(0, 100);
        }
    };

    $scope.validateContact = function () {
        if ($scope.newUser && $scope.newUser.contact) {
            $scope.newUser.contact = $scope.newUser.contact.replace(/\D/g, '').substring(0, 15);
        }
    };

    $scope.validatePassword = function () {
        if ($scope.newUser && $scope.newUser.password && $scope.newUser.password.length > 50) {
            $scope.newUser.password = $scope.newUser.password.substring(0, 50);
        }
    };

    $scope.loadAdminNotifications = function () {
        var getData = MySystem.getAdminNotifications($scope.currentAdminId || 1);
        getData.then(function (returnedData) {
            $scope.adminNotifications = Array.isArray(returnedData.data) ? returnedData.data : (returnedData.data && Array.isArray(returnedData.data.data)) ? returnedData.data.data : [];
            $scope.adminNotifications.forEach($scope.fixDate);
        }, function () {
            $scope.adminNotifications = [];
        });
    };

    $scope.loadRecentLogins = function () {
        var getData = MySystem.getRecentLogins();
        getData.then(function (returnedData) {
            var d = returnedData.data;
            $scope.recentLogins = Array.isArray(d) ? d : (d && Array.isArray(d.data)) ? d.data : [];
        });
    };

    $scope.$on('$viewContentLoaded', function () {
        if ($window.location.href.indexOf('AdminProcessingTracking') > -1) {
            $scope.loadAllRequests();
            $scope.loadStatuses();
        }
    });

    $scope.checkForNewResidents();

    // Chart Line
    $scope.getChartLine = function () {
        var getData = MySystem.getChartLineService();
        getData.then(function (returnedData) {
            $scope.linelabels = returnedData.data.barLabels;
            $scope.lineseries = returnedData.data.barSeries;
            $scope.linedata = returnedData.data.barData;

            $scope.labels = returnedData.data.barLabels;
            $scope.series = returnedData.data.barSeries;
            $scope.data = returnedData.data.barData;

            $scope.onClick = function (points, evt) {
                console.log(points, evt);
            };

            $scope.datasetOverride = [{ yAxisID: 'y-axis-1' }, { yAxisID: 'y-axis-2' }];

            $scope.options = {
                scales: {
                    yAxes: [
                        {
                            id: 'y-axis-1',
                            type: 'linear',
                            display: true,
                            position: 'left'
                        },
                        {
                            id: 'y-axis-2',
                            type: 'linear',
                            display: true,
                            position: 'right'
                        }
                    ]
                }
            };

            $scope.lineColors = ['#f59e0b', '#3b82f6'];

            $scope.lineDatasetOverride = [
                { yAxisID: 'y-axis-1' },
                { yAxisID: 'y-axis-2' }
            ];

            $scope.lineOptions = {
                scales: {
                    yAxes: [
                        {
                            id: 'y-axis-1',
                            type: 'linear',
                            display: true,
                            position: 'left',
                            ticks: {
                                beginAtZero: true,
                                callback: function (v) {
                                    if (Math.floor(v) === v) return v;
                                }
                            }
                        },
                        {
                            id: 'y-axis-2',
                            type: 'linear',
                            display: true,
                            position: 'right',
                            ticks: {
                                beginAtZero: true,
                                callback: function (v) {
                                    if (Math.floor(v) === v) return v;
                                }
                            }
                        }
                    ]
                }
            };

        }).catch(function () { });
    };

    // Chart Pie
    $scope.getChartPie = function () {
        var getData = MySystem.getChartPieService();
        getData.then(function (returnedData) {
            $scope.pielabels = returnedData.data.barLabels;
            $scope.pieseries = returnedData.data.barSeries;
            $scope.piedata = returnedData.data.barData[0];

            $scope.labels = returnedData.data.barLabels;
            $scope.series = returnedData.data.barSeries;
            $scope.data = returnedData.data.barData;

            $scope.pieOptions.tooltips.callbacks.label = function (ti, d) {
                var ds = d.datasets[ti.datasetIndex];
                var tot = ds.data.reduce(function (a, b) { return a + b; }, 0);
                var cur = ds.data[ti.index];
                return ' ' + d.labels[ti.index] + ': ' + cur + ' (' + (tot > 0 ? Math.round(cur / tot * 100) : 0) + '%)';
            };
        }).catch(function () { });
    };
    // Card Stats
    $scope.getCardDashboardFunc = function () {
        $scope.cardDashboardLoading = true;
        $scope.dashboardLoadError = false;
        var getData = MySystem.getCardDashboardService();
        getData.then(function (returnedData) {
            var responseData = returnedData.data;
            if (responseData && responseData.data && Array.isArray(responseData.data)) {
                $scope.cardDashboardData = responseData.data;
            } else if (Array.isArray(responseData)) {
                $scope.cardDashboardData = responseData;
            } else {
                $scope.cardDashboardData = [];
            }

            var desiredOrder = ['Total Requests', 'Pending', 'Completed', 'Rejected', 'Registered Users'];
            $scope.cardDashboardData.sort(function (a, b) {
                var ia = desiredOrder.indexOf(a.StatusName);
                var ib = desiredOrder.indexOf(b.StatusName);
                if (ia === -1 && ib === -1) return 0;
                if (ia === -1) return 1;
                if (ib === -1) return -1;
                return ia - ib;
            });

            var colorMap = {
                'Total Requests': '#10b981',
                'Pending': '#f59e0b',
                'Completed': '#3b82f6',
                'Rejected': '#ef4444',
                'Registered Users': '#FB7185'
            };
            var iconMap = {
                'Total Requests': 'receipt_long',
                'Pending': 'hourglass_empty',
                'Completed': 'check_circle',
                'Rejected': 'cancel',
                'Registered Users': 'people'
            };
            angular.forEach($scope.cardDashboardData, function (card) {
                card.ColorCode = colorMap[card.StatusName] || '#10b981';
                card.IconName = iconMap[card.StatusName] || 'description';
            });

            $scope.cardDashboardLoading = false;
            $scope.computeUrgencyAndAvg();
        }, function () {
            $scope.cardDashboardLoading = false;
            $scope.dashboardLoadError = true;
        });
    };

    $scope.initDocPagination = function () {
        $scope.docSearchQuery = "";
        $scope.docCurrentPage = 1;
        $scope.docPageSize = 6;
    };

    $scope.residentCardLoading = true;
    $scope.residentCardData = [];

    // Resident Cards
    $scope.getResidentCardStats = function () {
        if (!$scope.currentUserId) return;

        $scope.residentCardLoading = true;

        var getData = MySystem.getResidentCardStats($scope.currentUserId);
        getData.then(function (returnedData) {
            var responseData = returnedData.data;

            if (responseData && responseData.data && Array.isArray(responseData.data)) {
                $scope.residentCardData = responseData.data;
            } else if (Array.isArray(responseData)) {
                $scope.residentCardData = responseData;
            } else {
                $scope.residentCardData = [];
            }

            var desiredOrder = ['Total Requests', 'Pending', 'Completed', 'Rejected'];
            $scope.residentCardData.sort(function (a, b) {
                var ia = desiredOrder.indexOf(a.StatusName);
                var ib = desiredOrder.indexOf(b.StatusName);
                if (ia === -1 && ib === -1) return 0;
                if (ia === -1) return 1;
                if (ib === -1) return -1;
                return ia - ib;
            });

            var colorMap = {
                'Total Requests': '#10b981',
                'Pending': '#f59e0b',
                'Completed': '#3b82f6',
                'Rejected': '#ef4444'
            };
            var iconMap = {
                'Total Requests': 'description',
                'Pending': 'pending_actions',
                'Completed': 'task_alt',
                'Rejected': 'cancel'
            };

            angular.forEach($scope.residentCardData, function (card) {
                card.ColorCode = colorMap[card.StatusName] || '#10b981';
                card.IconName = iconMap[card.StatusName] || 'description';
            });

            angular.forEach($scope.residentCardData, function (card) {
                if (card.StatusName === 'Total Requests')
                    $scope.userDashStats.myRequests = card.StatusCount;
                else if (card.StatusName === 'Pending')
                    $scope.userDashStats.pending = card.StatusCount;
                else if (card.StatusName === 'Completed')
                    $scope.userDashStats.completed = card.StatusCount;
                else if (card.StatusName === 'Rejected')
                    $scope.userDashStats.rejected = card.StatusCount;
            });

            $scope.residentCardLoading = false;
        }, function () {
            $scope.residentCardLoading = false;
            $scope.residentCardData = [];
        });
    };

    // Resident Bar Graph
    $scope.getResidentBarGraph = function () {
        if (!$scope.currentUserId) return;

        var getData = MySystem.getResidentBarGraph($scope.currentUserId);
        getData.then(function (returnedData) {
            $scope.barlabels = returnedData.data.barLabels;
            $scope.barseries = returnedData.data.barSeries;

            // Build bar arrays from live tbl_resident_stats instead of raw sums
            var curMonth = new Date().getMonth();
            var liveTotal = new Array(12).fill(0);
            var livePending = new Array(12).fill(0);
            var liveCompleted = new Array(12).fill(0);
            var liveRejected = new Array(12).fill(0);
            var statsData = returnedData.data;
            var tot = 0, pen = 0, com = 0, rej = 0;
            if (statsData && statsData.barData && statsData.barData.length === 4) {
                statsData.barData[0].forEach(function (v) { tot += v; });
                statsData.barData[1].forEach(function (v) { pen += v; });
                statsData.barData[2].forEach(function (v) { com += v; });
                statsData.barData[3].forEach(function (v) { rej += v; });
            }
            liveTotal[curMonth] = ($scope.userDashStats && $scope.userDashStats.myRequests) ? $scope.userDashStats.myRequests : tot;
            livePending[curMonth] = ($scope.userDashStats && $scope.userDashStats.pending) ? $scope.userDashStats.pending : pen;
            liveCompleted[curMonth] = ($scope.userDashStats && $scope.userDashStats.completed) ? $scope.userDashStats.completed : com;
            liveRejected[curMonth] = ($scope.userDashStats && $scope.userDashStats.rejected) ? $scope.userDashStats.rejected : rej;

            $scope.bardata = [liveTotal, livePending, liveCompleted, liveRejected];
            $scope.labels = $scope.barlabels;
            $scope.series = $scope.barseries;
            $scope.data = $scope.bardata;

            $scope.onClick = function (points, evt) {
                console.log(points, evt);
            };

            $scope.datasetOverride = [{ yAxisID: 'y-axis-1' }, { yAxisID: 'y-axis-2' }];

            $scope.options = {
                scales: {
                    yAxes: [
                        {
                            id: 'y-axis-1',
                            type: 'linear',
                            display: true,
                            position: 'left'
                        },
                        {
                            id: 'y-axis-2',
                            type: 'linear',
                            display: true,
                            position: 'right'
                        }
                    ]
                }
            };

            $scope.barChartColors = [
                { backgroundColor: '#10b981', borderColor: '#10b981', pointBackgroundColor: '#10b981' },
                { backgroundColor: '#f59e0b', borderColor: '#f59e0b', pointBackgroundColor: '#f59e0b' },
                { backgroundColor: '#3b82f6', borderColor: '#3b82f6', pointBackgroundColor: '#3b82f6' },
                { backgroundColor: '#ef4444', borderColor: '#ef4444', pointBackgroundColor: '#ef4444' }
            ];
        }).catch(function () {
            $scope.barlabels = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
            $scope.barseries = ['Total', 'Pending', 'Completed', 'Rejected'];
            $scope.bardata = [
                [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
                [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
                [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
                [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]
            ];
            $scope.barChartColors = [
                { backgroundColor: '#10b981', borderColor: '#10b981', pointBackgroundColor: '#10b981' },
                { backgroundColor: '#f59e0b', borderColor: '#f59e0b', pointBackgroundColor: '#f59e0b' },
                { backgroundColor: '#3b82f6', borderColor: '#3b82f6', pointBackgroundColor: '#3b82f6' },
                { backgroundColor: '#ef4444', borderColor: '#ef4444', pointBackgroundColor: '#ef4444' }
            ];
        });
    };

    $scope.residentBarOptions = {
        responsive: true,
        maintainAspectRatio: true,
        legend: { display: false },
        scales: {
            xAxes: [{
                gridLines: { display: false },
                barPercentage: 0.3,
                categoryPercentage: 0.5
            }],
            yAxes: [{
                gridLines: { color: 'rgba(100,100,100,0.25)' },
                ticks: { beginAtZero: true }
            }]
        }
    };

    // Resident Pie Chart
    $scope.getResidentPieChart = function () {
        if (!$scope.currentUserId) return;

        var getData = MySystem.getResidentPieChart($scope.currentUserId);
        getData.then(function (returnedData) {
            $scope.pielabels = returnedData.data.barLabels;
            $scope.pieseries = returnedData.data.barSeries;
            $scope.piedata = returnedData.data.barData[0];

            $scope.labels = returnedData.data.barLabels;
            $scope.series = returnedData.data.barSeries;
            $scope.data = returnedData.data.barData[0];

            var colorMap = {
                'Total Requests': '#10b981',
                'Pending': '#f59e0b',
                'Completed': '#3b82f6',
                'Rejected': '#ef4444'
            };

            var colors = [];
            for (var i = 0; i < $scope.pielabels.length; i++) {
                colors.push(colorMap[$scope.pielabels[i]] || '#10b981');
            }
            $scope.pieChartColors = colors.map(function (c) {
                return { backgroundColor: c, borderColor: c, pointBackgroundColor: c };
            });

        }).catch(function () {
            $scope.pielabels = ['Total Requests', 'Pending', 'Completed', 'Rejected'];
            $scope.piedata = [0, 0, 0, 0];
            $scope.pieChartColors = [
                { backgroundColor: '#10b981', borderColor: '#10b981', pointBackgroundColor: '#10b981' },
                { backgroundColor: '#f59e0b', borderColor: '#f59e0b', pointBackgroundColor: '#f59e0b' },
                { backgroundColor: '#3b82f6', borderColor: '#3b82f6', pointBackgroundColor: '#3b82f6' },
                { backgroundColor: '#ef4444', borderColor: '#ef4444', pointBackgroundColor: '#ef4444' }
            ];
        });
    };

    $scope.recentReqPage = 1;
    $scope.recentReqPageSize = 13;
    $scope.recentReqTotalPages = function () {
        return Math.max(1, Math.ceil(($scope.recentRequests || []).length / $scope.recentReqPageSize));
    };
    $scope.recentReqPages = function () {
        var pages = [];
        for (var i = 1; i <= $scope.recentReqTotalPages(); i++) pages.push(i);
        return pages;
    };
    $scope.getPagedRecentRequests = function () {
        var list = $scope.recentRequests || [];
        var start = ($scope.recentReqPage - 1) * $scope.recentReqPageSize;
        return list.slice(start, start + $scope.recentReqPageSize);
    };
    $scope.recentReqGoToPage = function (p) {
        if (p < 1 || p > $scope.recentReqTotalPages()) return;
        $scope.recentReqPage = p;
    };

    $scope.loadUserDashboard = function () {
        if (!$scope.currentUserId) {
            Swal.fire("Error", "Please log in first.", "error").then(function () {
                $window.location.href = "/MySystem/LoginPage";
            });
            return;
        }
        $scope.getResidentCardStats();
        $scope.getResidentBarGraph();
        $scope.getResidentPieChart();
        var getData = MySystem.getUserRequests($scope.currentUserId);
        getData.then(function (returnedData) {
            var d = returnedData.data;
            var all = Array.isArray(d) ? d : (d && Array.isArray(d.data)) ? d.data : [];
            all.forEach($scope.fixDate);
            all.forEach(function (req) {
                if (req.date_requested && !(req.date_requested instanceof Date)) {
                    req.date_requested = new Date(req.date_requested);
                }
            });
            $scope.recentRequests = all;
            $scope.recentReqPage = 1;
        }).catch(function () {
            $scope.recentRequests = [];
        });
        $scope.loadBellNotifications();
        $scope.checkForNewResidents();
    };

    $scope.getResidentChartData = function () {
        $scope.getResidentBarGraph();
        $scope.getResidentPieChart();
    };

    $scope.filteredDocTypes = function () {
        if (!$scope.docSearchQuery) return $scope.allDocTypes;
        var q = $scope.docSearchQuery.toLowerCase();
        return ($scope.allDocTypes || []).filter(function (dt) {
            return (dt.type_name && dt.type_name.toLowerCase().indexOf(q) !== -1) ||
                (dt.description && dt.description.toLowerCase().indexOf(q) !== -1);
        });
    };

    $scope.pagedDocTypes = function () {
        var filtered = $scope.filteredDocTypes();
        var start = ($scope.docCurrentPage - 1) * $scope.docPageSize;
        return filtered.slice(start, start + $scope.docPageSize);
    };

    $scope.docTotalPages = function () {
        return Math.max(1, Math.ceil($scope.filteredDocTypes().length / $scope.docPageSize));
    };

    $scope.docPageRange = function () {
        var pages = [];
        for (var i = 1; i <= $scope.docTotalPages(); i++) pages.push(i);
        return pages;
    };

    $scope.docGoToPage = function (p) {
        if (p < 1 || p > $scope.docTotalPages()) return;
        $scope.docCurrentPage = p;
    };

    $scope.docNextPage = function () { $scope.docGoToPage($scope.docCurrentPage + 1); };
    $scope.docPrevPage = function () { $scope.docGoToPage($scope.docCurrentPage - 1); };
});