import { GeneralPostCard } from "@/components/cards/GeneralPostCard";
import { StudyMaterialCard } from "@/components/cards/StudyMaterialCard";
import { AnnouncementCard } from "@/components/cards/AnnouncementCard";
import { EventCard } from "@/components/cards/EventCard";
import { QuestionCard } from "@/components/cards/QuestionCard";
import { PollCard } from "@/components/cards/PollCard";

export function PostCard({ post, onLike, currentUserId }) {
  // Ensure the post object has the required fields
  const postData = {
    id: post.POST_ID,
    type: post.POST_TYPE,
    content: post.CONTENT,
    author: post.FULL_NAME,
    avatar: post.PROFILE_PIC_URL,
    timestamp: post.CREATED_AT,
    likes: post.LIKE_COUNT,
    comments: post.COMMENT_COUNT,
    user_liked: post.user_liked,
    media: post.MEDIA,
    title: post.TITLE,
    semester: post.SEMESTER,
    tags: post.TAGS, // you may need to extract tags from POST_TAGS if separate table
    deadline: post.DEADLINE,
    urgent: post.URGENT,
    eventDate: post.EVENT_DATE,
    location: post.LOCATION,
    pollQuestion: post.POLL_QUESTION,
    pollOptions: post.POLL_OPTIONS,
    score: post.SCORE,
    solved: post.SOLVED,
    userVotedOptionId: post.USER_VOTED_OPTION_ID,
  };

  switch (post.POST_TYPE) {
    case "Study Material":
      return <StudyMaterialCard data={postData} onLike={onLike} />;
    case "Announcement":
      return <AnnouncementCard data={postData} onLike={onLike} />;
    case "Event":
      return <EventCard data={postData} onLike={onLike} />;
    case "Question":
      return (
        <QuestionCard
          data={postData}
          onLike={onLike}
          currentUserId={currentUserId}
        />
      );
    case "Poll":
      return <PollCard data={postData} onLike={onLike} />;
    default:
      return <GeneralPostCard data={postData} onLike={onLike} />;
  }
}
