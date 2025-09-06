"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { generateNda } from "@/ai/flows/generate-nda-from-user-input";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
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
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { Sparkles, Copy, Check } from "lucide-react";

const formSchema = z.object({
  disclosingParty: z.string().min(1, "Disclosing party name is required."),
  receivingParty: z.string().min(1, "Receiving party name is required."),
  purpose: z.string().min(10, "Please provide a more detailed purpose (at least 10 characters)."),
});

export default function Home() {
  const [ndaText, setNdaText] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isCopied, setIsCopied] = useState(false);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      disclosingParty: "",
      receivingParty: "",
      purpose: "",
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsLoading(true);
    setNdaText("");
    try {
      const result = await generateNda(values);
      if (result.ndaText) {
        setNdaText(result.ndaText);
      } else {
        throw new Error("The generated NDA was empty.");
      }
    } catch (error) {
      console.error("Error generating NDA:", error);
      toast({
        variant: "destructive",
        title: "Generation Failed",
        description: "There was a problem generating your NDA. Please check your inputs and try again.",
      });
    } finally {
      setIsLoading(false);
    }
  }

  const handleCopy = () => {
    if (ndaText) {
      navigator.clipboard.writeText(ndaText).then(() => {
        setIsCopied(true);
        setTimeout(() => setIsCopied(false), 2000);
      });
    }
  };

  return (
    <main className="flex min-h-screen w-full flex-col items-center justify-center bg-background p-4 sm:p-6 md:p-8">
      <div className="w-full max-w-3xl mx-auto">
        <header className="text-center mb-8">
          <h1 className="text-4xl sm:text-5xl font-bold text-primary font-headline tracking-tight">
            NDA on the Fly
          </h1>
          <p className="mt-3 text-lg text-muted-foreground max-w-2xl mx-auto">
            Generate a simple Non-Disclosure Agreement instantly and privately. Your data is never stored.
          </p>
        </header>

        <Card className="w-full shadow-lg rounded-xl">
          <CardHeader>
            <CardTitle className="text-2xl font-headline">Create Your NDA</CardTitle>
            <CardDescription>
              Fill in the details below to generate your legal document.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="disclosingParty"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Disclosing Party</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g., Acme Inc." {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="receivingParty"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Receiving Party</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g., John Smith" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                <FormField
                  control={form.control}
                  name="purpose"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Purpose of Disclosure</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="e.g., To evaluate a potential business partnership regarding a new mobile application."
                          className="resize-none"
                          rows={3}
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className="flex justify-end pt-2">
                  <Button type="submit" disabled={isLoading} size="lg" className="w-full sm:w-auto">
                    {isLoading ? (
                      <>
                        <Sparkles className="mr-2 h-4 w-4 animate-spin" />
                        Generating...
                      </>
                    ) : (
                      <>
                        <Sparkles className="mr-2 h-4 w-4" />
                        Generate NDA
                      </>
                    )}
                  </Button>
                </div>
              </form>
            </Form>
          </CardContent>
          
          {ndaText && (
            <div className="animate-in fade-in-50 duration-500">
              <Separator className="my-0" />
              <CardHeader>
                <CardTitle className="font-headline">Your Generated NDA</CardTitle>
                <CardDescription>Review the document below and copy it to your clipboard.</CardDescription>
              </CardHeader>
              <CardContent>
                  <ScrollArea className="h-72 w-full rounded-md border bg-muted/20 p-4">
                      <pre className="text-sm whitespace-pre-wrap font-body text-foreground/90">{ndaText}</pre>
                  </ScrollArea>
              </CardContent>
              <CardFooter className="flex justify-end">
                  <Button onClick={handleCopy} disabled={isCopied} variant="outline" className="w-full sm:w-auto transition-all">
                      {isCopied ? (
                          <>
                              <Check className="mr-2 h-4 w-4 text-green-500" />
                              Copied!
                          </>
                      ) : (
                          <>
                              <Copy className="mr-2 h-4 w-4" />
                              Copy to Clipboard
                          </>
                      )}
                  </Button>
              </CardFooter>
            </div>
          )}
        </Card>
      </div>
    </main>
  );
}
