"use client";

import React, { useState, useTransition } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { generateLegalDocument } from "@/ai/flows/generate-legal-document";
import { FileText, Loader2, Save, Sparkles, ArrowLeft } from "lucide-react";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import type { LegalDocument } from "@/lib/types";

interface GenerationDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (doc: Omit<LegalDocument, "id" | "createdAt">) => void;
  savedDocuments: LegalDocument[];
}

type Step = "select_template" | "fill_form" | "generating" | "show_result";

const formSchema = z.object({
  clientName: z.string().min(2, { message: "Client name is required." }),
  additionalContext: z.string().optional(),
});

const templates = [
  { name: "NDA", description: "Non-Disclosure Agreement" },
  { name: "Contract", description: "Standard Service Contract" },
];

export function GenerationDialog({ open, onOpenChange, onSave, savedDocuments }: GenerationDialogProps) {
  const [step, setStep] = useState<Step>("select_template");
  const [templateName, setTemplateName] = useState("");
  const [generatedText, setGeneratedText] = useState("");
  const [isPending, startTransition] = useTransition();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: { clientName: "", additionalContext: "" },
  });

  const handleSelectTemplate = (name: string) => {
    setTemplateName(name);
    setStep("fill_form");
  };

  const onSubmit = (values: z.infer<typeof formSchema>) => {
    setStep("generating");
    startTransition(async () => {
      try {
        const savedDocumentData = savedDocuments.reduce((acc, doc) => {
            acc[`${doc.clientName}_${doc.templateName}`] = doc.documentText;
            return acc;
        }, {} as Record<string, any>);

        const result = await generateLegalDocument({
          templateName,
          clientName: values.clientName,
          additionalContext: values.additionalContext,
          savedDocumentData,
        });
        setGeneratedText(result.documentText);
        setStep("show_result");
      } catch (error) {
        console.error("Failed to generate document:", error);
        // Optionally, show a toast notification here
        setStep("fill_form"); // Go back to form on error
      }
    });
  };

  const handleSave = () => {
    onSave({
      clientName: form.getValues("clientName"),
      templateName,
      documentText: generatedText,
    });
    handleClose();
  };

  const handleClose = () => {
    onOpenChange(false);
    // Reset state after a delay to allow for closing animation
    setTimeout(() => {
      setStep("select_template");
      form.reset();
      setGeneratedText("");
      setTemplateName("");
    }, 300);
  };
  
  const handleBack = () => {
    if (step === 'fill_form') {
      setStep('select_template');
    } else if (step === 'show_result') {
      setStep('fill_form');
    }
  }

  const titleMap: Record<Step, string> = {
    select_template: "Select a Template",
    fill_form: `New ${templateName}`,
    generating: "Generating Document...",
    show_result: "Generated Document",
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            {(step === 'fill_form' || step === 'show_result') && (
              <Button variant="ghost" size="icon" onClick={handleBack} className="mr-2">
                <ArrowLeft className="h-4 w-4"/>
              </Button>
            )}
            {titleMap[step]}
          </DialogTitle>
          <DialogDescription>
            {step === 'select_template' && 'Choose a document type to start.'}
            {step === 'fill_form' && 'Fill in the details to generate your document.'}
            {step === 'generating' && 'The AI is crafting your document. Please wait.'}
            {step === 'show_result' && 'Review the generated document below.'}
          </DialogDescription>
        </DialogHeader>

        {step === "select_template" && (
          <div className="grid grid-cols-1 gap-4 py-4 md:grid-cols-2">
            {templates.map((template) => (
              <Card
                key={template.name}
                onClick={() => handleSelectTemplate(template.name)}
                className="cursor-pointer transition-all hover:shadow-md hover:border-primary"
              >
                <CardHeader className="flex flex-row items-center gap-4">
                  <FileText className="h-8 w-8 text-primary" />
                  <div>
                    <CardTitle>{template.name}</CardTitle>
                    <CardDescription>{template.description}</CardDescription>
                  </div>
                </CardHeader>
              </Card>
            ))}
          </div>
        )}

        {step === "fill_form" && (
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="clientName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Client Name</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., Acme Corporation" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="additionalContext"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Additional Context</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Include any specific clauses, terms, or details..."
                        className="min-h-[150px]"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <DialogFooter>
                <Button type="submit" className="bg-accent hover:bg-accent/90">
                  <Sparkles className="mr-2 h-4 w-4" />
                  Generate
                </Button>
              </DialogFooter>
            </form>
          </Form>
        )}

        {(step === "generating" || step === "show_result") && (
          <div className="py-4">
            <ScrollArea className="h-[50vh] rounded-md border p-4">
              {step === "generating" ? (
                <div className="flex h-full flex-col items-center justify-center gap-4 text-muted-foreground">
                  <Loader2 className="h-12 w-12 animate-spin text-primary" />
                  <p>Analyzing context and generating document...</p>
                </div>
              ) : (
                <pre className="whitespace-pre-wrap text-sm">{generatedText}</pre>
              )}
            </ScrollArea>
          </div>
        )}
        
        {step === 'show_result' && (
            <DialogFooter>
                <Button type="button" onClick={handleSave}>
                    <Save className="mr-2 h-4 w-4" />
                    Save to Library
                </Button>
            </DialogFooter>
        )}
      </DialogContent>
    </Dialog>
  );
}
