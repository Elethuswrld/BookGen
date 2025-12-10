'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormDescription,
} from '@/components/ui/form';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
  } from "@/components/ui/select"
import { Loader2 } from 'lucide-react';
import { useState } from 'react';
import { useToast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';
import { uploadBookAction } from '@/lib/actions';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import * as mammoth from 'mammoth';
import * as pdf from 'pdf-parse';

const formSchema = z.object({
  title: z.string().min(2, {
    message: 'Title must be at least 2 characters.',
  }),
  author: z.string().min(2, {
    message: 'Author must be at least 2 characters.',
  }),
  coverImage: z.string().min(1, { message: 'Please select a cover image.' }),
  genre: z.string().min(1, { message: 'Please select a genre.' }),
  bookFile: z
    .any()
    .refine((files) => typeof window === 'undefined' || files instanceof FileList, 'Must be a FileList.')
    .refine((files) => files?.length === 1, 'Book file is required.'),
});

async function getFileText(file: File) {
    const fileBuffer = await file.arrayBuffer();
    if (file.type === 'application/pdf') {
        const data = await pdf(Buffer.from(fileBuffer));
        return data.text;
    } else if (file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
        const result = await mammoth.extractRawText({ arrayBuffer: fileBuffer });
        return result.value;
    } else if (file.type === 'text/plain') {
        return new TextDecoder().decode(fileBuffer);
    } else {
        // Fallback for other doc types like .doc
        try {
            const result = await mammoth.extractRawText({ arrayBuffer: fileBuffer });
            return result.value;
        } catch (e) {
            throw new Error("Unsupported file type. Please upload a .txt, .docx, or .pdf file.");
        }
    }
}


export function UploadForm() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();
  const router = useRouter();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: '',
      author: '',
      coverImage: '',
      genre: '',
      bookFile: undefined,
    },
  });

  const fileRef = form.register('bookFile');

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsSubmitting(true);
    try {
      const file = values.bookFile[0];
      if (!file) {
        throw new Error("File not found.");
      }

      const bookText = await getFileText(file);

      if (!bookText) {
        throw new Error("Could not extract text from the file.");
      }

      await uploadBookAction({
        title: values.title,
        author: values.author,
        coverImage: values.coverImage,
        genre: values.genre,
        bookText: bookText
      });

      toast({
        title: 'Book Uploaded!',
        description: `${values.title} is now in your library.`,
      });
      router.push('/');
    } catch (error) {
      console.error('Failed to upload book:', error);
      toast({
        title: 'Upload Failed',
        description: 'Could not upload the book. The AI may have had trouble splitting it into chapters. Please check the file and try again.',
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
        <FormField
          control={form.control}
          name="title"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Title</FormLabel>
              <FormControl>
                <Input placeholder="Pride and Prejudice" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="author"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Author</FormLabel>
              <FormControl>
                <Input placeholder="Jane Austen" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="coverImage"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Cover Image</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a cover style" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                    {PlaceHolderImages.map((image) => (
                        <SelectItem key={image.id} value={image.id}>
                            {image.description}
                        </SelectItem>
                    ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="genre"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Genre</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a genre" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                    <SelectItem value="Novel">Novel</SelectItem>
                    <SelectItem value="Drama">Drama</SelectItem>
                    <SelectItem value="Finance">Finance</SelectItem>
                    <SelectItem value="Fiction">Fiction</SelectItem>
                    <SelectItem value="Non-Fiction">Non-Fiction</SelectItem>
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="bookFile"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Book File (.txt, .doc, .docx, .pdf)</FormLabel>
              <FormControl>
                <Input type="file" accept=".txt,.doc,.docx,.pdf" {...fileRef} />
              </FormControl>
              <FormDescription>
                Upload the full text of your book as a single .txt, .doc, .docx, or .pdf file.
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <div className="flex justify-end">
            <Button type="submit" disabled={isSubmitting}>
            {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {isSubmitting ? 'Processing...' : 'Upload Book'}
            </Button>
        </div>
      </form>
    </Form>
  );
}
