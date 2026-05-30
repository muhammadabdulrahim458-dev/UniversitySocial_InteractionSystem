"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import {
  Activity,
  AlertTriangle,
  Users,
  CheckCircle,
  XCircle,
  RefreshCw,
  Search,
  Shield,
  FileText,
  EyeOff,
  UserCog,
  Gavel,
} from "lucide-react";

// Helper to safely convert CLOB to string
const safeText = (value) => {
  if (!value) return "";
  if (typeof value === "string") return value;
  if (value && typeof value.getData === "function") return value.getData();
  return String(value);
};

export default function AdminDashboard() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState("reports");
  const [stats, setStats] = useState({});
  const [reports, setReports] = useState([]);
  const [logs, setLogs] = useState([]);
  const [users, setUsers] = useState([]);
  const [hiddenPosts, setHiddenPosts] = useState([]);
  const [hiddenComments, setHiddenComments] = useState([]);
  const [restrictedUsers, setRestrictedUsers] = useState({
    banned: [],
    suspended: [],
    muted: [],
  });
  const [appeals, setAppeals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [reportFilter, setReportFilter] = useState("all");
  const [actionModal, setActionModal] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) router.push("/login");
    else {
      Promise.all([
        fetchStats(),
        fetchReports(),
        fetchLogs(),
        fetchUsers(),
      ]).finally(() => setLoading(false));
    }
  }, []);

  useEffect(() => {
    if (activeTab === "hidden") fetchHidden();
    if (activeTab === "restricted") fetchRestrictedUsers();
    if (activeTab === "appeals") fetchAppeals();
  }, [activeTab]);

  const fetchStats = async () => {
    const res = await fetch("/api/admin/stats", {
      headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
    });
    if (res.ok) setStats(await res.json());
  };

  const fetchReports = async () => {
    const res = await fetch("/api/admin/reports", {
      headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
    });
    if (res.ok) setReports(await res.json());
  };

  const fetchLogs = async () => {
    const res = await fetch("/api/admin/logs", {
      headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
    });
    if (res.ok) setLogs(await res.json());
  };

  const fetchUsers = async () => {
    const res = await fetch(`/api/admin/users?search=${searchTerm}`, {
      headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
    });
    if (res.ok) setUsers(await res.json());
  };

  const fetchHidden = async () => {
    const res = await fetch("/api/admin/hidden", {
      headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
    });
    if (res.ok) {
      const data = await res.json();
      setHiddenPosts(data.posts || []);
      setHiddenComments(data.comments || []);
    }
  };

  const fetchRestrictedUsers = async () => {
    const res = await fetch("/api/admin/restricted-users", {
      headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
    });
    if (res.ok) setRestrictedUsers(await res.json());
  };

  const fetchAppeals = async () => {
    const res = await fetch("/api/admin/appeals", {
      headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
    });
    if (res.ok) setAppeals(await res.json());
  };

  const restoreItem = async (targetType, targetId) => {
    try {
      const res = await fetch("/api/admin/restore", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify({ targetType, targetId }),
      });
      if (!res.ok) throw new Error();
      toast.success("Item restored successfully");
      fetchHidden();
      fetchStats();
      fetchReports();
    } catch (err) {
      toast.error("Failed to restore");
    }
  };

  const revertUserAction = async (userId, action) => {
    try {
      const res = await fetch("/api/admin/restore-user", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify({ userId, action }),
      });
      if (!res.ok) throw new Error();
      toast.success(
        `User ${action === "unban" ? "unbanned" : action === "unsuspend" ? "unsuspended" : "unmuted"} successfully`,
      );
      fetchRestrictedUsers();
      fetchStats();
    } catch (err) {
      toast.error("Failed to revert action");
    }
  };

  const resolveAppeal = async (appealId, decision) => {
    try {
      const res = await fetch(`/api/admin/appeals/${appealId}/resolve`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify({ decision, resolutionNote: "" }),
      });
      if (!res.ok) throw new Error();
      toast.success(
        `Appeal ${decision === "APPROVE" ? "approved" : "rejected"}`,
      );
      fetchAppeals();
    } catch (err) {
      toast.error("Failed to resolve appeal");
    }
  };

  const handleAction = async (
    reportId,
    targetType,
    targetId,
    authorId,
    action,
    reason,
    expiryDays,
  ) => {
    let finalTargetType = targetType;
    let finalTargetId = targetId;
    if (["WARN", "MUTE", "SUSPEND", "BAN"].includes(action)) {
      if (!authorId) {
        toast.error("Cannot apply user action: missing author ID");
        return;
      }
      finalTargetType = "USER";
      finalTargetId = authorId;
    }
    try {
      const res = await fetch("/api/admin/actions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify({
          reportId,
          targetType: finalTargetType,
          targetId: finalTargetId,
          action,
          reason,
          expiryDays,
        }),
      });
      if (!res.ok) throw new Error();
      toast.success("Action applied");
      setActionModal(null);
      fetchReports();
      fetchLogs();
      fetchStats();
      fetchHidden();
      fetchRestrictedUsers();
    } catch (err) {
      toast.error("Failed to apply action");
    }
  };

  const promoteUser = async (userId) => {
    try {
      const res = await fetch(`/api/admin/users/${userId}/promote`, {
        method: "POST",
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      });
      if (!res.ok) throw new Error();
      toast.success("User promoted to admin");
      fetchUsers();
    } catch (err) {
      toast.error("Failed to promote");
    }
  };

  const filteredReports = reports.filter(
    (r) => reportFilter === "all" || r.STATUS === reportFilter,
  );

  const statsCards = [
    {
      title: "Total Reports",
      value: stats.totalReports || 0,
      icon: AlertTriangle,
      description: "Aggregated user flags",
    },
    {
      title: "Pending Reviews",
      value: stats.pendingReports || 0,
      icon: Activity,
      description: "Requires immediate attention",
    },
    {
      title: "Active Members",
      value: stats.activeUsers || 0,
      icon: Users,
      description: "Currently dynamic profiles",
    },
    {
      title: "Banned Access",
      value: stats.bannedUsers || 0,
      icon: XCircle,
      description: "Restricted from system access",
    },
  ];

  if (loading) {
    return (
      <div className="flex h-[50vh] w-full items-center justify-center space-x-2">
        <RefreshCw className="h-5 w-5 animate-spin text-muted-foreground" />
        <span className="text-sm font-medium text-muted-foreground">
          Loading system infrastructure...
        </span>
      </div>
    );
  }

  return (
    <div className="container mx-auto max-w-7xl space-y-8 p-6 md:p-8">
      <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between border-b pb-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Admin Workspace</h1>
          <p className="text-sm text-muted-foreground">
            Manage system reports, execute moderate operations, and regulate
            structural access privileges.
          </p>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {statsCards.map((stat) => (
          <Card
            key={stat.title}
            className="overflow-hidden transition-all hover:shadow-sm"
          >
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium tracking-wide text-muted-foreground uppercase">
                {stat.title}
              </CardTitle>
              <stat.icon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold tracking-tight">
                {stat.value}
              </div>
              <p className="mt-1 text-xs text-muted-foreground">
                {stat.description}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Tabs
        value={activeTab}
        onValueChange={setActiveTab}
        className="space-y-6"
      >
        <div className="overflow-x-auto pb-1">
          <TabsList className="inline-flex w-full justify-start md:w-auto">
            <TabsTrigger value="reports" className="gap-2">
              <AlertTriangle className="h-4 w-4" /> Reports
            </TabsTrigger>
            <TabsTrigger value="logs" className="gap-2">
              <FileText className="h-4 w-4" /> Moderation Logs
            </TabsTrigger>
            <TabsTrigger value="users" className="gap-2">
              <Shield className="h-4 w-4" /> User Management
            </TabsTrigger>
            <TabsTrigger value="hidden" className="gap-2">
              <EyeOff className="h-4 w-4" /> Hidden Content
            </TabsTrigger>
            <TabsTrigger value="restricted" className="gap-2">
              <UserCog className="h-4 w-4" /> Restricted Users
            </TabsTrigger>
            <TabsTrigger value="appeals" className="gap-2">
              <Gavel className="h-4 w-4" /> Appeals
            </TabsTrigger>
          </TabsList>
        </div>

        {/* Reports Tab – unchanged */}
        <TabsContent value="reports" className="space-y-4 outline-none">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0">
              <div>
                <CardTitle className="text-lg font-semibold">
                  Incident Flags
                </CardTitle>
                <CardDescription>
                  Review and respond to recent algorithmic or user flags.
                </CardDescription>
              </div>
              <div className="flex items-center gap-2">
                <Select value={reportFilter} onValueChange={setReportFilter}>
                  <SelectTrigger className="w-[150px] shadow-none">
                    <SelectValue placeholder="Status categorization" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Statuses</SelectItem>
                    <SelectItem value="PENDING">Pending Action</SelectItem>
                    <SelectItem value="REVIEWED">Reviewed</SelectItem>
                    <SelectItem value="DISMISSED">Dismissed</SelectItem>
                  </SelectContent>
                </Select>
                <Button
                  onClick={fetchReports}
                  variant="outline"
                  size="icon"
                  title="Refresh Feed"
                >
                  <RefreshCw className="h-4 w-4" />
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {filteredReports.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <CheckCircle className="h-8 w-8 text-muted-foreground opacity-50 mb-3" />
                  <p className="text-sm font-medium text-muted-foreground">
                    Workspace clean. No matching reports found.
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-muted/50">
                        <TableHead className="w-[100px]">Type</TableHead>
                        <TableHead className="max-w-[300px]">
                          Content Payload
                        </TableHead>
                        <TableHead>Stated Reason</TableHead>
                        <TableHead className="w-[120px]">
                          Status Tracker
                        </TableHead>
                        <TableHead className="text-right w-[100px]">
                          Operation
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredReports.map((report) => (
                        <TableRow
                          key={report.REPORT_ID}
                          className="hover:bg-muted/30 transition-colors"
                        >
                          <TableCell className="font-medium">
                            <Badge variant="outline">
                              {report.POST_ID ? "Post" : "Comment"}
                            </Badge>
                          </TableCell>
                          <TableCell className="max-w-md truncate font-sans text-sm">
                            {safeText(
                              report.POST_CONTENT || report.COMMENT_CONTENT,
                            )}
                          </TableCell>
                          <TableCell className="text-muted-foreground text-sm">
                            {report.REASON}
                          </TableCell>
                          <TableCell>
                            <Badge
                              variant={
                                report.STATUS === "PENDING"
                                  ? "destructive"
                                  : "secondary"
                              }
                            >
                              {report.STATUS}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right">
                            {report.STATUS === "PENDING" && (
                              <Button
                                size="sm"
                                variant="default"
                                onClick={() =>
                                  setActionModal({
                                    reportId: report.REPORT_ID,
                                    targetType: report.POST_ID
                                      ? "POST"
                                      : "COMMENT",
                                    targetId:
                                      report.POST_ID || report.COMMENT_ID,
                                    authorId: report.AUTHOR_ID,
                                  })
                                }
                              >
                                Review
                              </Button>
                            )}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Logs Tab – unchanged */}
        <TabsContent value="logs" className="space-y-4 outline-none">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg font-semibold">
                Moderation Records
              </CardTitle>
              <CardDescription>
                Comprehensive analytical trace of administrative protocols.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {logs.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <FileText className="h-8 w-8 text-muted-foreground opacity-50 mb-3" />
                  <p className="text-sm font-medium text-muted-foreground">
                    Audit logs are completely empty.
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-muted/50">
                        <TableHead>Administrator</TableHead>
                        <TableHead>Target Entity</TableHead>
                        <TableHead>Action Deployed</TableHead>
                        <TableHead className="max-w-[200px]">
                          Reasoning Context
                        </TableHead>
                        <TableHead className="text-right">Timestamp</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {logs.map((log) => (
                        <TableRow
                          key={log.ACTION_ID}
                          className="hover:bg-muted/30 transition-colors"
                        >
                          <TableCell className="font-medium text-sm">
                            {log.ADMIN_NAME}
                          </TableCell>
                          <TableCell className="text-sm">
                            <Badge variant="outline" className="font-mono">
                              {log.TARGET_TYPE} #{log.TARGET_ID}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-sm">
                            {log.ACTION_TAKEN}
                          </TableCell>
                          <TableCell className="max-w-[200px] truncate text-muted-foreground text-sm">
                            {log.REASON || (
                              <span className="text-muted-foreground/40 italic">
                                Unspecified
                              </span>
                            )}
                          </TableCell>
                          <TableCell className="text-right text-muted-foreground text-sm font-mono">
                            {new Date(log.CREATED_AT).toLocaleString()}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Users Tab – unchanged */}
        <TabsContent value="users" className="space-y-4 outline-none">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg font-semibold">
                System Identity Directives
              </CardTitle>
              <CardDescription>
                Search accounts, customize privilege levels, and override
                restriction metrics.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex max-w-md items-center gap-2">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    placeholder="Search query by naming or metadata..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-9 shadow-none"
                  />
                </div>
                <Button onClick={fetchUsers} variant="secondary">
                  Execute Search
                </Button>
              </div>

              <div className="overflow-x-auto rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-muted/50">
                      <TableHead className="w-[80px]">UID</TableHead>
                      <TableHead>Identity Fullname</TableHead>
                      <TableHead>Communication Matrix</TableHead>
                      <TableHead>Access Tier</TableHead>
                      <TableHead>Status Indicators</TableHead>
                      <TableHead className="text-right">
                        Privilege Operations
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {users.map((user) => (
                      <TableRow
                        key={user.USER_ID}
                        className="hover:bg-muted/30 transition-colors"
                      >
                        <TableCell className="font-mono text-xs text-muted-foreground">
                          {user.USER_ID}
                        </TableCell>
                        <TableCell className="font-medium text-sm">
                          {user.FULL_NAME}
                        </TableCell>
                        <TableCell className="text-muted-foreground text-sm">
                          {user.EMAIL}
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant={
                              user.ROLE === "admin" ? "default" : "outline"
                            }
                            className="capitalize"
                          >
                            {user.ROLE}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant={
                              user.IS_ACTIVE === "Y" ? "secondary" : "outline"
                            }
                          >
                            {user.IS_ACTIVE === "Y" ? "Active" : "Inactive"}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          {user.ROLE !== "admin" && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => promoteUser(user.USER_ID)}
                            >
                              Promote to Admin
                            </Button>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Hidden Content Tab – unchanged */}
        <TabsContent value="hidden" className="space-y-6 outline-none">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg font-semibold">
                Isolated Posts Repository
              </CardTitle>
              <CardDescription>
                Regulate data blocks isolated by administrative command loops.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {hiddenPosts.length === 0 ? (
                <p className="py-4 text-center text-sm text-muted-foreground">
                  No posts matching isolation parameters.
                </p>
              ) : (
                <div className="overflow-x-auto rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-muted/50">
                        <TableHead className="w-[80px]">PID</TableHead>
                        <TableHead>Author Context</TableHead>
                        <TableHead className="max-w-[350px]">
                          Payload String
                        </TableHead>
                        <TableHead className="text-right">
                          State Restoration
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {hiddenPosts.map((post) => (
                        <TableRow
                          key={post.POST_ID}
                          className="hover:bg-muted/30 transition-colors"
                        >
                          <TableCell className="font-mono text-xs text-muted-foreground">
                            {post.POST_ID}
                          </TableCell>
                          <TableCell className="font-medium text-sm">
                            {post.AUTHOR_NAME}
                          </TableCell>
                          <TableCell className="max-w-md truncate text-muted-foreground text-sm">
                            {safeText(post.CONTENT)}
                          </TableCell>
                          <TableCell className="text-right">
                            <Button
                              size="sm"
                              variant="outline"
                              className="gap-1.5"
                              onClick={() => restoreItem("POST", post.POST_ID)}
                            >
                              <RefreshCw className="h-3 w-3" /> Restore Entity
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg font-semibold">
                Isolated Comments Repository
              </CardTitle>
              <CardDescription>
                Regulate contextual message entries restricted from
                conversational frameworks.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {hiddenComments.length === 0 ? (
                <p className="py-4 text-center text-sm text-muted-foreground">
                  No comments matching isolation parameters.
                </p>
              ) : (
                <div className="overflow-x-auto rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-muted/50">
                        <TableHead className="w-[80px]">CID</TableHead>
                        <TableHead>Author Context</TableHead>
                        <TableHead className="max-w-[350px]">
                          Payload String
                        </TableHead>
                        <TableHead className="text-right">
                          State Restoration
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {hiddenComments.map((comment) => (
                        <TableRow
                          key={comment.COMMENT_ID}
                          className="hover:bg-muted/30 transition-colors"
                        >
                          <TableCell className="font-mono text-xs text-muted-foreground">
                            {comment.COMMENT_ID}
                          </TableCell>
                          <TableCell className="font-medium text-sm">
                            {comment.AUTHOR_NAME}
                          </TableCell>
                          <TableCell className="max-w-md truncate text-muted-foreground text-sm">
                            {safeText(comment.CONTENT)}
                          </TableCell>
                          <TableCell className="text-right">
                            <Button
                              size="sm"
                              variant="outline"
                              className="gap-1.5"
                              onClick={() =>
                                restoreItem("COMMENT", comment.COMMENT_ID)
                              }
                            >
                              <RefreshCw className="h-3 w-3" /> Restore Entity
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* RESTRICTED USERS TAB */}
        <TabsContent value="restricted" className="space-y-6 outline-none">
          <Card>
            <CardHeader>
              <CardTitle>Banned Users</CardTitle>
              <CardDescription>
                Users who have been permanently banned.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {restrictedUsers.banned?.length === 0 ? (
                <p className="py-4 text-center text-muted-foreground">
                  No banned users.
                </p>
              ) : (
                <div className="overflow-x-auto rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-muted/50">
                        <TableHead>ID</TableHead>
                        <TableHead>Name</TableHead>
                        <TableHead>Email</TableHead>
                        <TableHead>Action</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {restrictedUsers.banned?.map((user) => (
                        <TableRow key={user.USER_ID}>
                          <TableCell>{user.USER_ID}</TableCell>
                          <TableCell>{user.FULL_NAME}</TableCell>
                          <TableCell>{user.EMAIL}</TableCell>
                          <TableCell>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() =>
                                revertUserAction(user.USER_ID, "unban")
                              }
                            >
                              Unban
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Suspended Users</CardTitle>
              <CardDescription>
                Users with temporary suspension (is_active = 'N').
              </CardDescription>
            </CardHeader>
            <CardContent>
              {restrictedUsers.suspended?.length === 0 ? (
                <p className="py-4 text-center text-muted-foreground">
                  No suspended users.
                </p>
              ) : (
                <div className="overflow-x-auto rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-muted/50">
                        <TableHead>ID</TableHead>
                        <TableHead>Name</TableHead>
                        <TableHead>Email</TableHead>
                        <TableHead>Action</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {restrictedUsers.suspended?.map((user) => (
                        <TableRow key={user.USER_ID}>
                          <TableCell>{user.USER_ID}</TableCell>
                          <TableCell>{user.FULL_NAME}</TableCell>
                          <TableCell>{user.EMAIL}</TableCell>
                          <TableCell>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() =>
                                revertUserAction(user.USER_ID, "unsuspend")
                              }
                            >
                              Unsuspend
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Muted Users</CardTitle>
              <CardDescription>
                Users with active mutes (cannot post/comment).
              </CardDescription>
            </CardHeader>
            <CardContent>
              {restrictedUsers.muted?.length === 0 ? (
                <p className="py-4 text-center text-muted-foreground">
                  No muted users.
                </p>
              ) : (
                <div className="overflow-x-auto rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-muted/50">
                        <TableHead>ID</TableHead>
                        <TableHead>Name</TableHead>
                        <TableHead>Email</TableHead>
                        <TableHead>Expires At</TableHead>
                        <TableHead>Action</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {restrictedUsers.muted?.map((user) => (
                        <TableRow key={user.USER_ID}>
                          <TableCell>{user.USER_ID}</TableCell>
                          <TableCell>{user.FULL_NAME}</TableCell>
                          <TableCell>{user.EMAIL}</TableCell>
                          <TableCell>
                            {new Date(user.EXPIRES_AT).toLocaleString()}
                          </TableCell>
                          <TableCell>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() =>
                                revertUserAction(user.USER_ID, "unmute")
                              }
                            >
                              Unmute
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* APPEALS TAB */}
        <TabsContent value="appeals" className="space-y-4 outline-none">
          <Card>
            <CardHeader>
              <CardTitle>Pending Appeals</CardTitle>
              <CardDescription>
                User requests to reverse moderation actions.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {appeals.length === 0 ? (
                <p className="py-4 text-center text-muted-foreground">
                  No pending appeals.
                </p>
              ) : (
                <div className="space-y-4">
                  {appeals.map((appeal) => (
                    <Card
                      key={appeal.APPEAL_ID}
                      className="border border-muted"
                    >
                      <CardContent className="p-4 space-y-3">
                        <div className="flex justify-between">
                          <div>
                            <p className="font-semibold">{appeal.USER_NAME}</p>
                            <p className="text-sm text-muted-foreground">
                              {appeal.EMAIL}
                            </p>
                          </div>
                          <p className="text-xs text-muted-foreground">
                            {new Date(appeal.CREATED_AT).toLocaleString()}
                          </p>
                        </div>
                        <div>
                          <p className="text-sm font-medium">
                            Reported content:
                          </p>
                          <p className="text-sm border rounded p-2 bg-muted/20">
                            {appeal.REPORTED_CONTENT || "N/A"}
                          </p>
                          <p className="text-sm font-medium mt-2">
                            Report reason:
                          </p>
                          <p className="text-sm">{appeal.REPORT_REASON}</p>
                          <p className="text-sm font-medium mt-2">
                            Appeal reason:
                          </p>
                          <p className="text-sm">{appeal.APPEAL_TEXT}</p>
                        </div>
                        <div className="flex justify-end gap-2 pt-2">
                          <Button
                            variant="outline"
                            onClick={() =>
                              resolveAppeal(appeal.APPEAL_ID, "REJECT")
                            }
                          >
                            Reject
                          </Button>
                          <Button
                            onClick={() =>
                              resolveAppeal(appeal.APPEAL_ID, "APPROVE")
                            }
                          >
                            Approve (Revert manually)
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Action Modal – unchanged */}
      <Dialog open={!!actionModal} onOpenChange={() => setActionModal(null)}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Deploy Moderation Protocol</DialogTitle>
            <DialogDescription>
              Select an intervention directive to regulate system safety
              thresholds.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-5 py-4">
            <div className="space-y-2">
              <Label htmlFor="action-select">
                Target Intervention Directive
              </Label>
              <Select
                onValueChange={(val) =>
                  setActionModal({ ...actionModal, action: val })
                }
              >
                <SelectTrigger id="action-select" className="shadow-none">
                  <SelectValue placeholder="Select operational directive" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="DISMISS">
                    Dismiss Incident Flag (No Action)
                  </SelectItem>
                  <SelectItem value="HIDE">
                    Isolate/Hide Targeted Payload Content
                  </SelectItem>
                  <SelectItem value="WARN">
                    Dispatch Compliance Warning Flag
                  </SelectItem>
                  <SelectItem value="MUTE">
                    Restrict Account Input Streams (Mute Account)
                  </SelectItem>
                  <SelectItem value="SUSPEND">
                    Terminate System Session Entry (Suspend Account)
                  </SelectItem>
                  <SelectItem value="BAN">
                    Commit Permanent Identity Revocation (Ban User)
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="action-reason">
                Incident Report Auditing Reason
              </Label>
              <Textarea
                id="action-reason"
                placeholder="Document professional situational analytics..."
                className="min-h-[80px] resize-none shadow-none"
                onChange={(e) =>
                  setActionModal({ ...actionModal, reason: e.target.value })
                }
              />
            </div>
            {(actionModal?.action === "MUTE" ||
              actionModal?.action === "SUSPEND") && (
              <div className="space-y-2">
                <Label htmlFor="action-duration">
                  Intervention Duration (Days)
                </Label>
                <Input
                  id="action-duration"
                  type="number"
                  placeholder="Enter positive integer value, e.g., 7"
                  className="shadow-none"
                  onChange={(e) =>
                    setActionModal({
                      ...actionModal,
                      expiryDays: parseInt(e.target.value),
                    })
                  }
                />
              </div>
            )}
          </div>
          <div className="flex justify-end gap-2 border-t pt-4">
            <Button variant="outline" onClick={() => setActionModal(null)}>
              Abort Protocol
            </Button>
            <Button
              onClick={() =>
                handleAction(
                  actionModal?.reportId,
                  actionModal?.targetType,
                  actionModal?.targetId,
                  actionModal?.authorId,
                  actionModal?.action,
                  actionModal?.reason,
                  actionModal?.expiryDays,
                )
              }
            >
              Commit Changes
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
