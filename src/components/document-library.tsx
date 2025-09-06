"use client";

import type { LegalDocument } from "@/lib/types";
import { formatDistanceToNow } from "date-fns";
import { FileText, MoreVertical, Eye, Trash2 } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface DocumentLibraryProps {
  documents: LegalDocument[];
  onPreview: (doc: LegalDocument) => void;
}

export function DocumentLibrary({ documents, onPreview }: DocumentLibraryProps) {
  if (documents.length === 0) {
    return (
      <div className="flex flex-1 items-center justify-center rounded-lg border border-dashed shadow-sm">
        <div className="flex flex-col items-center gap-1 text-center">
          <h3 className="text-2xl font-bold tracking-tight">No documents yet</h3>
          <p className="text-sm text-muted-foreground">
            Create your first document to get started.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {documents.map((doc) => (
        <Card
          key={doc.id}
          className="flex flex-col transition-shadow duration-300 hover:shadow-lg"
        >
          <CardHeader>
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-secondary">
                  <FileText className="h-5 w-5 text-muted-foreground" />
                </div>
                <div>
                  <CardTitle className="text-lg">{doc.templateName}</CardTitle>
                  <CardDescription>{doc.clientName}</CardDescription>
                </div>
              </div>
            </div>
          </CardHeader>
          <CardContent className="flex-grow">
            {/* Can add a short snippet of the document here in the future */}
          </CardContent>
          <CardFooter className="flex justify-between text-sm text-muted-foreground">
            <span>
              Created {formatDistanceToNow(new Date(doc.createdAt), { addSuffix: true })}
            </span>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onPreview(doc)}
            >
              <Eye className="mr-2 h-4 w-4" />
              Preview
            </Button>
          </CardFooter>
        </Card>
      ))}
    </div>
  );
}
