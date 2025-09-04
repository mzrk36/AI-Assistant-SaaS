import { useState, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { chatService } from "@/services/chatService";
import type { FAQ } from "@shared/schema";

interface FaqUploaderProps {
  faqs: FAQ[];
}

export default function FaqUploader({ faqs }: FaqUploaderProps) {
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const uploadFaqsMutation = useMutation({
    mutationFn: chatService.uploadFaqs,
    onSuccess: () => {
      toast({
        title: "Success",
        description: "FAQs uploaded successfully!",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/faqs"] });
      setError(null);
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to upload FAQs",
        variant: "destructive",
      });
    },
  });

  const parseFaqContent = (content: string): { question: string; answer: string }[] => {
    const lines = content.split('\n').filter(line => line.trim() !== '');
    const parsedFaqs: { question: string; answer: string }[] = [];
    let currentQ: string | null = null;
    let currentA: string = '';

    for (const line of lines) {
      const qMatch = line.match(/^[Qq]:\s*(.*)/);
      const aMatch = line.match(/^[Aa]:\s*(.*)/);

      if (qMatch) {
        if (currentQ && currentA) {
          parsedFaqs.push({ question: currentQ.trim(), answer: currentA.trim() });
        }
        currentQ = qMatch[1];
        currentA = '';
      } else if (aMatch) {
        if (currentQ) {
          currentA = aMatch[1];
        }
      } else if (currentQ) {
        currentA += '\n' + line;
      }
    }
    
    if (currentQ && currentA) {
      parsedFaqs.push({ question: currentQ.trim(), answer: currentA.trim() });
    }

    return parsedFaqs;
  };

  const handleFileChange = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setError(null);

    if (file.type !== 'text/plain') {
      setError('Please upload a valid .txt file.');
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const content = e.target?.result as string;
      if (content) {
        const parsed = parseFaqContent(content);
        if (parsed.length === 0) {
          setError("Could not parse any Q/A pairs. Ensure format is 'Q: question' and 'A: answer'.");
        } else {
          uploadFaqsMutation.mutate(parsed);
        }
      } else {
        setError('File is empty or could not be read.');
      }
    };
    reader.onerror = () => {
      setError('Error reading file.');
    };
    reader.readAsText(file);
    event.target.value = '';
  }, [uploadFaqsMutation]);

  return (
    <Card className="flex flex-col h-full">
      <CardHeader>
        <CardTitle>Knowledge Base</CardTitle>
      </CardHeader>
      <CardContent className="flex-1 flex flex-col">
        <div className="mb-6">
          <label 
            htmlFor="faq-upload" 
            className="w-full cursor-pointer bg-muted/50 border-2 border-dashed border-border rounded-lg p-6 flex flex-col items-center justify-center text-center hover:bg-muted hover:border-primary/50 transition-colors"
            data-testid="faq-upload-area"
          >
            <i className="fas fa-cloud-upload-alt text-2xl text-muted-foreground mb-2"></i>
            <span className="text-sm font-medium text-foreground">Click to upload .txt file</span>
            <span className="text-xs text-muted-foreground mt-1">Format: Q: question A: answer</span>
          </label>
          <input 
            id="faq-upload" 
            type="file" 
            accept=".txt" 
            className="hidden" 
            onChange={handleFileChange} 
            data-testid="input-faq-file"
          />
          {error && <p className="text-destructive text-sm mt-2" data-testid="text-faq-error">{error}</p>}
        </div>

        <div className="flex-grow overflow-y-auto">
          <div className="flex items-center justify-between mb-3">
            <h4 className="text-md font-semibold text-foreground">Uploaded FAQs</h4>
            <span className="text-sm text-muted-foreground bg-muted px-2 py-1 rounded-full" data-testid="text-faq-count">
              {faqs.length}
            </span>
          </div>
          
          {faqs.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-4" data-testid="text-no-faqs">
              No FAQs uploaded yet.
            </p>
          ) : (
            <div className="space-y-3 text-sm max-h-64 overflow-y-auto chat-scroll">
              {faqs.map((faq, index) => (
                <div key={faq.id} className="p-3 bg-muted/30 rounded-md border border-border" data-testid={`card-faq-${index}`}>
                  <p className="font-semibold text-foreground">{faq.question}</p>
                  <p className="text-muted-foreground mt-1">{faq.answer}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
