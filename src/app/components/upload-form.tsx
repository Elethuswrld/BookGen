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
import { useAuth } from '@/firebase';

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


export function UploadForm() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();
  const router = useRouter();
  const auth = useAuth();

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
      if (!auth?.currentUser) {
        throw new Error("You must be logged in to upload a book.");
      }

      const file = values.bookFile[0];
      if (!file) {
        throw new Error("File not found.");
      }

      const formData = new FormData();
      formData.append('title', values.title);
      formData.append('author', values.author);
      formData.append('coverImage', values.coverImage);
      formData.append('genre', values.genre);
      formData.append('bookFile', file);

      const token = await auth.currentUser.getIdToken();
      await uploadBookAction(formData, token);

      toast({
        title: 'Book Uploaded!',
        description: `${values.title} is now in your library.`,
      });
      router.push('/');
    } catch (error: any) {
      console.error('Failed to upload book:', error);
      toast({
        title: 'Upload Failed',
        description: error.message || 'Could not upload the book. Please check the file and try again.',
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
                <Input type="file" accept=".txt,.doc,.docx,.pdf,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document" {...fileRef} />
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
