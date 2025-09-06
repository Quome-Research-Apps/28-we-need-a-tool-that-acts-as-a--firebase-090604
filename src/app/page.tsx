"use client";

import * as React from "react";
import {
  FilePlus2,
  FileText,
  Library,
  PanelLeft,
  Search,
} from "lucide-react";
import { useLocalStorage } from "@/hooks/use-local-storage";
import type { LegalDocument } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarProvider,
  SidebarInset,
  SidebarTrigger,
  SidebarFooter,
} from "@/components/ui/sidebar";
import { LegaliaVaultIcon } from "@/components/icons";
import { DocumentLibrary } from "@/components/document-library";
import { GenerationDialog } from "@/components/generation-dialog";
import { DocumentPreviewDialog } from "@/components/document-preview-dialog";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

export default function Home() {
  const [documents, setDocuments] = useLocalStorage<LegalDocument[]>(
    "legal-documents",
    []
  );
  const [searchQuery, setSearchQuery] = React.useState("");
  const [generationDialogOpen, setGenerationDialogOpen] = React.useState(false);
  const [previewDocument, setPreviewDocument] = React.useState<LegalDocument | null>(null);

  const { toast } = useToast();

  const handleSaveDocument = (doc: Omit<LegalDocument, "id" | "createdAt">) => {
    const newDocument: LegalDocument = {
      ...doc,
      id: new Date().toISOString(),
      createdAt: new Date().toISOString(),
    };
    setDocuments([newDocument, ...documents]);
    toast({
      title: "Document Saved",
      description: `"${doc.templateName} for ${doc.clientName}" has been saved to your library.`,
    });
  };

  const handleDeleteDocument = (id: string) => {
    setDocuments(documents.filter((doc) => doc.id !== id));
    toast({
      title: "Document Deleted",
      description: "The document has been removed from your library.",
      variant: "destructive",
    });
    setPreviewDocument(null);
  };
  
  const filteredDocuments = documents.filter(
    (doc) =>
      doc.clientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      doc.templateName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <SidebarProvider>
      <Sidebar>
        <SidebarHeader className="p-4">
          <div className="flex items-center gap-3">
            <LegaliaVaultIcon className="size-8 text-primary" />
            <h1 className="text-xl font-semibold group-data-[collapsible=icon]:hidden">
              LegaliaVault
            </h1>
          </div>
        </SidebarHeader>
        <SidebarContent>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton isActive tooltip="Library">
                <Library />
                <span>Library</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarContent>
        <SidebarFooter className="p-4">
          <p className="text-xs text-muted-foreground group-data-[collapsible=icon]:hidden">
            Your personal, secure digital filing cabinet.
          </p>
        </SidebarFooter>
      </Sidebar>

      <SidebarInset className="flex flex-col">
        <header className="sticky top-0 z-10 flex h-14 items-center justify-between gap-4 border-b bg-background/80 px-4 backdrop-blur-sm sm:px-6">
          <SidebarTrigger className="md:hidden" />
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-semibold">Document Library</h1>
          </div>
          <div className="flex items-center gap-4">
            <div className="relative flex-1 md:grow-0">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                type="search"
                placeholder="Search documents..."
                className="w-full rounded-lg bg-background pl-8 md:w-[200px] lg:w-[320px]"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <Button
              onClick={() => setGenerationDialogOpen(true)}
              className="bg-primary hover:bg-primary/90"
            >
              <FilePlus2 className="mr-2 h-4 w-4" />
              New Document
            </Button>
          </div>
        </header>

        <main className="flex-1 overflow-auto p-4 sm:p-6">
          <DocumentLibrary
            documents={filteredDocuments}
            onPreview={setPreviewDocument}
          />
        </main>
      </SidebarInset>

      <GenerationDialog
        open={generationDialogOpen}
        onOpenChange={setGenerationDialogOpen}
        onSave={handleSaveDocument}
        savedDocuments={documents}
      />

      <DocumentPreviewDialog
        document={previewDocument}
        open={!!previewDocument}
        onOpenChange={(open) => !open && setPreviewDocument(null)}
        onDelete={handleDeleteDocument}
      />
    </SidebarProvider>
  );
}
