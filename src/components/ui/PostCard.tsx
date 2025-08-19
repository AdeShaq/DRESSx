import * as React from 'react';
import Image from 'next/image';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Heart, MessageCircle } from 'lucide-react';
import { GalleryPost, Comment } from '@/lib/types';
import { db } from '@/lib/firebase';
import { doc, updateDoc, arrayUnion, arrayRemove, increment } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { v4 as uuidv4 } from 'uuid';
import { cn } from '@/lib/utils';

interface PostCardProps {
  post: GalleryPost;
}

export const PostCard: React.FC<PostCardProps> = ({ post }) => {
    const { toast } = useToast();
    const [comment, setComment] = React.useState('');
    const [currentUser, setCurrentUser] = React.useState<{ email: string; displayName?: string } | null>(null);

    React.useEffect(() => {
        const userCreds = localStorage.getItem('user_credentials');
        if (userCreds) {
            setCurrentUser(JSON.parse(userCreds));
        }
    }, []);

    const hasLiked = currentUser ? post.likedBy?.includes(currentUser.email) : false;

    const handleLike = async () => {
        if (!currentUser) {
            toast({ variant: 'destructive', description: 'You must be logged in to like posts.' });
            return;
        }
        const postRef = doc(db, "posts", post.id);
        try {
            if (hasLiked) {
                await updateDoc(postRef, {
                    likedBy: arrayRemove(currentUser.email),
                    likes: increment(-1),
                });
            } else {
                await updateDoc(postRef, {
                    likedBy: arrayUnion(currentUser.email),
                    likes: increment(1),
                });
            }
        } catch (error) {
            console.error("Error liking post:", error);
            toast({ variant: 'destructive', description: 'Could not update like.' });
        }
    };

    const handleCommentSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!currentUser || !comment.trim()) {
            toast({ variant: 'destructive', description: 'You must be logged in and write a comment.' });
            return;
        }
        const postRef = doc(db, "posts", post.id);
        const newComment: Comment = {
            id: uuidv4(),
            authorId: currentUser.email,
            authorName: currentUser.displayName || 'Anonymous',
            text: comment.trim(),
            createdAt: Date.now(),
        };
        try {
            await updateDoc(postRef, {
                comments: arrayUnion(newComment)
            });
            setComment('');
        } catch (error) {
            console.error("Error adding comment:", error);
            toast({ variant: 'destructive', description: 'Could not add comment.' });
        }
    };

  return (
    <Card>
      <CardHeader className="p-2">
        <p className="text-sm font-semibold">{post.creatorName}</p>
      </CardHeader>
      <CardContent className="p-0">
        <div className="aspect-[3/4] w-full bg-muted">
            <Image
                src={post.imageUrl}
                alt="Gallery post"
                width={400}
                height={533}
                className="object-cover w-full h-full"
                unoptimized
            />
        </div>
      </CardContent>
      <CardFooter className="p-2 flex justify-between">
        <div className="flex gap-2">
            <Button variant="ghost" size="icon" onClick={handleLike}>
                <Heart className={cn("h-5 w-5", hasLiked && "fill-red-500 text-red-500")} />
            </Button>
            <Dialog>
                <DialogTrigger asChild>
                    <Button variant="ghost" size="icon">
                        <MessageCircle className="h-5 w-5" />
                    </Button>
                </DialogTrigger>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Comments</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4 max-h-[400px] overflow-y-auto p-4">
                        {post.comments?.length > 0 ? (
                            post.comments.map(c => (
                                <div key={c.id} className="text-sm">
                                    <span className="font-bold">{c.authorName}: </span>
                                    <span>{c.text}</span>
                                </div>
                            ))
                        ) : (
                            <p className="text-sm text-muted-foreground">No comments yet.</p>
                        )}
                    </div>
                    <form onSubmit={handleCommentSubmit} className="flex gap-2 pt-4 border-t">
                        <Input
                            value={comment}
                            onChange={(e) => setComment(e.target.value)}
                            placeholder="Add a comment..."
                        />
                        <Button type="submit">Post</Button>
                    </form>
                </DialogContent>
            </Dialog>
        </div>
        <p className="text-xs text-muted-foreground">{new Date(post.createdAt).toLocaleDateString()}</p>
      </CardFooter>
    </Card>
  );
};
