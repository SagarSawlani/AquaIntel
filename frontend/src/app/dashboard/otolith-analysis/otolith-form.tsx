"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { analyzeOtolithMorphometrics, type AnalyzeOtolithMorphometricsOutput } from "@/ai/flows/otolith-morphometrics-ai";
import { Loader2, UploadCloud, Fish, Microscope, Ruler, Scan } from "lucide-react";
import Image from "next/image";

const FormSchema = z.object({
  image: z
    .any()
    .refine((files) => files?.length == 1, "Image is required.")
    .refine((files) => files?.[0]?.size <= 5000000, `Max file size is 5MB.`)
    .refine(
      (files) => ["image/jpeg", "image/png", "image/webp"].includes(files?.[0]?.type),
      ".jpg, .jpeg, .png and .webp files are accepted."
    ),
});

export default function OtolithForm() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AnalyzeOtolithMorphometricsOutput | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof FormSchema>>({
    resolver: zodResolver(FormSchema),
  });

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      form.setValue('image', event.target.files)
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    } else {
        setPreview(null);
    }
  };

  const toBase64 = (file: File): Promise<string> => new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = error => reject(error);
  });

  async function onSubmit(data: z.infer<typeof FormSchema>) {
    setLoading(true);
    setResult(null);
    try {
      const imageFile = data.image[0];
      const imageUrl = await toBase64(imageFile);
      
      const response = await analyzeOtolithMorphometrics({ imageUrl });
      setResult(response);
    } catch (error) {
      console.error("Otolith analysis failed:", error);
      toast({
        variant: "destructive",
        title: "Analysis Failed",
        description: "An error occurred during the otolith analysis. Please try again.",
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <Card>
                    <CardHeader>
                    <CardTitle>Upload Otolith Image</CardTitle>
                    <CardDescription>Select an image file to extract morphometric data using AI.</CardDescription>
                    </CardHeader>
                    <CardContent>
                    <FormField
                        control={form.control}
                        name="image"
                        render={({ field }) => (
                        <FormItem>
                            <FormControl>
                                <div className="flex flex-col items-center justify-center w-full">
                                    <label htmlFor="dropzone-file" className="relative flex flex-col items-center justify-center w-full h-64 border-2 border-dashed rounded-lg cursor-pointer bg-card hover:bg-muted">
                                        {preview ? (
                                            <Image src={preview} alt="Image preview" layout="fill" className="object-contain h-full w-full rounded-lg p-2" />
                                        ) : (
                                            <div className="flex flex-col items-center justify-center pt-5 pb-6 text-center">
                                                <UploadCloud className="w-10 h-10 mb-4 text-muted-foreground" />
                                                <p className="mb-2 text-sm text-foreground"><span className="font-semibold">Click to upload</span> or drag and drop</p>
                                                <p className="text-xs text-muted-foreground">PNG, JPG, or WEBP (MAX. 5MB)</p>
                                            </div>
                                        )}
                                        <Input 
                                            id="dropzone-file" 
                                            type="file" 
                                            className="hidden"
                                            accept="image/png, image/jpeg, image/webp"
                                            onChange={handleFileChange}
                                        />
                                    </label>
                                </div> 
                            </FormControl>
                            <FormMessage className="pt-2" />
                        </FormItem>
                        )}
                    />
                    </CardContent>
                    <CardFooter>
                        <Button type="submit" disabled={loading} className="w-full" size="lg">
                            {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Scan className="mr-2 h-4 w-4" />}
                            Analyze Image
                        </Button>
                    </CardFooter>
                </Card>
            </form>
        </Form>
      
      <Card className="sticky top-24">
        <CardHeader>
          <CardTitle>Analysis Results</CardTitle>
          <CardDescription>Morphometric data and species identification will appear here.</CardDescription>
        </CardHeader>
        <CardContent className="min-h-[30rem] flex items-center justify-center">
            {loading && (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                    <Loader2 className="h-16 w-16 animate-spin text-primary mb-4" />
                    <h3 className="text-2xl font-semibold tracking-tight font-headline">AI analysis in progress</h3>
                    <p className="text-muted-foreground mt-2">Extracting data from the otolith...</p>
                </div>
            )}
            {!loading && !result && (
                <div className="flex flex-col items-center justify-center text-center py-12 h-full text-muted-foreground">
                    <Microscope className="h-20 w-20 mb-4" />
                    <p className="text-lg">Results will be displayed here once analysis is complete.</p>
                </div>
            )}
            {result && (
                <div className="space-y-6 w-full">
                    <div className="text-center">
                        <p className="text-sm font-medium text-muted-foreground">Identified Species</p>
                        <p className="text-3xl font-bold font-headline tracking-tight text-primary">{result.speciesId}</p>
                    </div>
                    <div className="space-y-4">
                        <h3 className="text-lg font-semibold font-headline text-center">Morphometric Data</h3>
                        <div className="grid grid-cols-2 gap-4 text-center">
                            <div className="bg-muted/50 rounded-lg p-4">
                                <p className="text-sm text-muted-foreground">Length</p>
                                <p className="text-2xl font-semibold">{result.morphometricData.length.toFixed(2)} <span className="text-sm text-muted-foreground">mm</span></p>
                            </div>
                            <div className="bg-muted/50 rounded-lg p-4">
                                <p className="text-sm text-muted-foreground">Width</p>
                                <p className="text-2xl font-semibold">{result.morphometricData.width.toFixed(2)} <span className="text-sm text-muted-foreground">mm</span></p>
                            </div>
                             <div className="bg-muted/50 rounded-lg p-4">
                                <p className="text-sm text-muted-foreground">Area</p>
                                <p className="text-2xl font-semibold">{result.morphometricData.area.toFixed(2)} <span className="text-sm text-muted-foreground">mm²</span></p>
                            </div>
                             <div className="bg-muted/50 rounded-lg p-4">
                                <p className="text-sm text-muted-foreground">Perimeter</p>
                                <p className="text-2xl font-semibold">{result.morphometricData.perimeter.toFixed(2)} <span className="text-sm text-muted-foreground">mm</span></p>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </CardContent>
      </Card>
    </div>
  );
}
