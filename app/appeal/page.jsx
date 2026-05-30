"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";

export default function UserAppealsPage() {
  const router = useRouter();
  const [appeals, setAppeals] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("token");

    if (!token) {
      router.push("/login");
      return;
    }

    fetchAppeals();
  }, []);

  const fetchAppeals = async () => {
    try {
      const res = await fetch("/api/appeals/user", {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      });

      if (!res.ok) throw new Error();

      const data = await res.json();
      setAppeals(data);
    } catch {
      toast.error("Failed to load appeals");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="container max-w-4xl mx-auto px-4 py-8">
        <div className="space-y-3 mb-8">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-4 w-72" />
        </div>

        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <Card key={i}>
              <CardHeader className="space-y-3">
                <Skeleton className="h-5 w-52" />
                <Skeleton className="h-4 w-32" />
              </CardHeader>

              <CardContent>
                <Skeleton className="h-4 w-full mb-2" />
                <Skeleton className="h-4 w-4/5 mb-4" />
                <Skeleton className="h-3 w-40" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="container max-w-4xl mx-auto px-4 py-8">
      {/* Page Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">My Appeals</h1>

        <p className="text-muted-foreground mt-2">
          Track the status and review history of your submitted appeals.
        </p>
      </div>

      {/* Empty State */}
      {appeals.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-14 text-center">
            <div className="space-y-2">
              <h3 className="font-semibold text-lg">No Appeals Found</h3>

              <p className="text-sm text-muted-foreground max-w-md">
                You haven't submitted any appeals yet. Any future appeal
                requests will appear here with their review status.
              </p>
            </div>
          </CardContent>
        </Card>
      ) : (
        <>
          {/* Stats */}
          <div className="mb-6">
            <Card>
              <CardContent className="py-4">
                <p className="text-sm text-muted-foreground">Total Appeals</p>
                <p className="text-2xl font-bold">{appeals.length}</p>
              </CardContent>
            </Card>
          </div>

          {/* Appeals List */}
          <div className="space-y-5">
            {appeals.map((appeal) => (
              <Card
                key={appeal.APPEAL_ID}
                className="transition-all duration-200 hover:shadow-md"
              >
                <CardHeader>
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div>
                      <CardTitle className="text-lg">
                        Appeal{" "}
                        <span className="font-mono">#{appeal.APPEAL_ID}</span>
                      </CardTitle>

                      <CardDescription className="mt-1">
                        Related Report{" "}
                        <span className="font-mono">
                          #{appeal.TARGET_REPORT_ID}
                        </span>
                      </CardDescription>
                    </div>

                    <Badge
                      variant={
                        appeal.STATUS === "APPROVED"
                          ? "success"
                          : appeal.STATUS === "REJECTED"
                            ? "destructive"
                            : "secondary"
                      }
                    >
                      {appeal.STATUS}
                    </Badge>
                  </div>

                  <p className="text-xs text-muted-foreground">
                    Submitted {new Date(appeal.CREATED_AT).toLocaleString()}
                  </p>
                </CardHeader>

                <Separator />

                <CardContent className="pt-6">
                  <div className="space-y-4">
                    <div>
                      <p className="text-sm leading-relaxed">
                        {appeal.APPEAL_TEXT}
                      </p>
                    </div>

                    {appeal.RESOLVED_AT && (
                      <div className="rounded-md border bg-muted/40 px-3 py-2">
                        <p className="text-xs text-muted-foreground">
                          Resolved on{" "}
                          {new Date(appeal.RESOLVED_AT).toLocaleString()}
                        </p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
