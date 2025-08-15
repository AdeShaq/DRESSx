import { createServer } from '@/lib/supabase/server';
import { Frown } from 'lucide-react';
import { HistoryClientContent } from './HistoryClientContent';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';

export default async function HistoryPage() {
  const supabase = createServer();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    // Or redirect to login page
    return (
        <div className="flex flex-col items-center min-h-screen bg-background p-4">
            <div className="w-full max-w-4xl">
                <Card>
                    <CardHeader>
                        <CardTitle>Access Denied</CardTitle>
                        <CardDescription>
                        You must be logged in to view your generation history.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="flex flex-col items-center justify-center text-center py-16">
                        <Frown className="h-16 w-16 text-muted-foreground mb-4" />
                        <h3 className="text-xl font-semibold">Please Log In</h3>
                        <p className="text-muted-foreground">Your amazing creations are waiting for you.</p>
                    </CardContent>
                </Card>
            </div>
      </div>
    );
  }

  // Fetch images from the last 24 hours
  const twentyFourHoursAgo = new Date(new Date().getTime() - 24 * 60 * 60 * 1000).toISOString();

  const { data: history, error } = await supabase
    .from('generated_images')
    .select('id, image_url, created_at')
    .eq('user_id', user.id)
    .gte('created_at', twentyFourHoursAgo)
    .order('created_at', { ascending: false });

  if (error) {
    console.error("Error fetching history:", error);
    // Render an error state
    return <div>Error loading history. Please try again later.</div>;
  }

  // The 'history' type from Supabase will have string | null for image_url and created_at.
  // We need to ensure they are what we expect for the client component.
  const typedHistory = history
    .map(item => ({
      id: item.id,
      dataUri: item.image_url ?? '',
      timestamp: item.created_at ? new Date(item.created_at).getTime() : 0,
    }))
    .filter(item => item.dataUri); // Filter out items with no image_url

  return <HistoryClientContent initialHistory={typedHistory} />;
}
