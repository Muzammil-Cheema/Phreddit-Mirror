// src/components/createCommentPage.js
import '../stylesheets/createPages.css';
import { useRef } from 'react';
import axios from 'axios';
import { TextBox, SubmitButton } from './formSubmission.js';
import { useDataContext } from './dataContext.js';
import { usePageContext } from './pageContext.js';

export default function CreateCommentPage() {
  const { data, updatePosts, updateComments } = useDataContext();
  const { repliedToObjectID, repliedToPostID } = usePageContext();

  console.log("Replying to comment:", repliedToObjectID, "— parent post:", repliedToPostID);

  const contentRef = useRef(null);
  const userNameRef = useRef(null);
  const validations = [];

  return (
    <div className="create-page">
      <h1 className="create-header">Add a Comment</h1>

      <TextBox
        labelText="Comment Body *"
        placeholderText="Enter the comment text (500 character max)"
        maxLength={500}
        inputRef={contentRef}
        addValidation={(f) => validations.push(f)}
      />
      <TextBox
        labelText="Username *"
        placeholderText="Enter your Username (cannot be empty)"
        maxLength={-1}
        inputRef={userNameRef}
        addValidation={(f) => validations.push(f)}
      />

      <SubmitButton
        innerText="Submit Comment"
        validations={validations}
        updateOnSuccess={() => addComment(
          { data, updatePosts, updateComments, repliedToObjectID },
          { contentRef, userNameRef }
        )}
        renderOnSuccess={repliedToPostID}
      />
    </div>
  );
}

async function addComment(
  { data, updatePosts, updateComments, repliedToObjectID },
  { contentRef, userNameRef }
) {
  const content = contentRef.current.value.trim();
  const username = userNameRef.current.value.trim();
  if (!content || !username) return;

  let savedComment;
  try {
    const res = await axios.post('http://localhost:8000/comments', {
      content,
      commentIDs: [],
      commentedBy: username,
      commentedDate: new Date(),
    });
    savedComment = res.data;
  } catch (err) {
    console.error('Failed to create comment:', err);
    return;
  }

  updateComments(prev => [...prev, savedComment]);

  const isPost = data.posts.some(p => p._id === repliedToObjectID);
  if (isPost) {
    const parent = data.posts.find(p => p._id === repliedToObjectID);
    const updatedIDs = [...parent.commentIDs, savedComment._id];
    await axios.put(`http://localhost:8000/posts/${repliedToObjectID}`, { commentIDs: updatedIDs });
    updatePosts(prev =>
      prev.map(p => p._id === repliedToObjectID ? { ...p, commentIDs: updatedIDs } : p)
    );
  } else {
    const parent = data.comments.find(c => c._id === repliedToObjectID);
    const updatedIDs = [...(parent.commentIDs||[]), savedComment._id];
    await axios.put(`http://localhost:8000/comments/${repliedToObjectID}`, { commentIDs: updatedIDs });
    updateComments(prev =>
      prev.map(c => c._id === repliedToObjectID ? { ...c, commentIDs: updatedIDs } : c)
    );
  }
}
