// src/components/createPostPage.js
import '../stylesheets/createPages.css';

import { useState, useRef } from 'react';
import { TextBox, SubmitButton, Dropdown } from './formSubmission';
import { useDataContext } from './dataContext';
import { useUserContext } from './userContext';
import { validateHyperlinks } from '../utils/markdownUtils';

export default function CreatePostPage() {
  const { data, updateCommunities, createPost, createLinkFlair } = useDataContext();
  const { user } = useUserContext();
  const [selectedCommunity, setSelectedCommunity] = useState(null);
  const [selectedLinkFlair, setSelectedLinkFlair] = useState({ content: "No LinkFlair", id: "none" });
  const validations = [];

  const titleRef = useRef(null);
  const bodyRef = useRef(null);
  // const usernameRef = useRef(null);
  const linkFlairRef = useRef(null);


  //Makes communities that the user is a part of show up before other communities. 
  const memberCommunities = data.communities.filter(c =>
    c.members.includes(user.displayName)
  );
  const otherCommunities = data.communities.filter(c =>
    !c.members.includes(user.displayName)
  );
  const sortedCommunities = [...memberCommunities, ...otherCommunities];

  return (
    <div className="create-page">
      <h1 className="create-header">Create a New Post</h1>

      <Dropdown 
        label='Community'
        items={sortedCommunities}
        selectedItem={selectedCommunity}
        setSelectedItem={setSelectedCommunity}
        getItemName={(community) => community.name}
        getItemID={(community) => community._id}
        addValidation={(f) => validations.push(f)}
        required={true}
      />

      <Dropdown 
        label='LinkFlair'
        items={data.linkFlairs}
        selectedItem={selectedLinkFlair}
        setSelectedItem={setSelectedLinkFlair}
        getItemName={(flair) => flair.content}
        getItemID={(flair) => flair._id}
        addValidation={(f) => validations.push(f)}
        required={false}
        customSelections={[{ content: "No LinkFlair", id: "none" }, { content: "Custom LinkFlair", id: "custom" }]}
      />
      {selectedLinkFlair?.id === "custom" && 
        <TextBox 
          labelText='' 
          placeholderText='Enter your custom linkflair (30 char max)' 
          maxLength={30} 
          inputRef={linkFlairRef} 
          addValidation={(f) => validations.push(f)}
        />
      }

      <TextBox 
        labelText='Title *' 
        placeholderText='Enter the post title (100 char max)' 
        maxLength={100} 
        inputRef={titleRef} 
        addValidation={(f) => validations.push(f)}
      />
      <TextBox 
        labelText='Body *' 
        placeholderText='Enter the post body (hyperlinks allowed)' 
        maxLength={-1} 
        inputRef={bodyRef} 
        addValidation={(f) => validations.push(f)}
      />
      {/* <TextBox 
        labelText='Username *' 
        placeholderText='Enter your Username (cannot be empty)' 
        maxLength={-1} 
        inputRef={usernameRef} 
        addValidation={(f) => validations.push(f)}
      /> */}
      
      <SubmitButton 
        innerText="Submit Post" 
        validations={validations} 
        updateOnSuccess={() => 
          addPost(
            { updateCommunities, createPost, createLinkFlair},
            [titleRef, bodyRef, linkFlairRef],
            [selectedCommunity, selectedLinkFlair],
            { user }
          )
        }
        renderOnSuccess="home"
      />
    </div>
  );
}

async function handleLinkFlair({ createLinkFlair }, linkFlairRef, selectedLinkFlair) {
  if (selectedLinkFlair.id === "none") return null; //No flair
  if (selectedLinkFlair.id !== "custom") return selectedLinkFlair._id;  //Existing flair
  if (!linkFlairRef.current.value.trim()) return null;    //Custom flair, empty or whitespace-only textbox

  const newFlair = await createLinkFlair(linkFlairRef.current.value);

  return newFlair._id;
}

async function addPost({ updateCommunities, createPost, createLinkFlair}, [titleRef, bodyRef, linkFlairRef], [selectedCommunity, selectedLinkFlair], { user }) {
  const title = titleRef.current.value.trim();
  const body = bodyRef.current.value.trim();

  // Validate hyperlinks in the post body.
  const hyperlinkError = validateHyperlinks(body);
  if (hyperlinkError) {
    alert(hyperlinkError);
    return;
  }

  const flairID = await handleLinkFlair({createLinkFlair}, linkFlairRef, selectedLinkFlair);
  const postInfo = {title, content: body, createdBy: user._id};
  if (flairID) postInfo.linkflairID = flairID;  
  const newPost = await createPost(postInfo);
  
  // Update the community that the post belongs to.
  console.log("Community we are adding a post to: ", selectedCommunity);
  updateCommunities(prevCommunities =>
    prevCommunities.map(c => {
      if (c._id.toString() === selectedCommunity._id.toString()) {
        const isNewMember = !c.members.includes(user);
        return {
          ...c,
          postIDs: [...c.postIDs, newPost._id],
          members: isNewMember ? [...c.members, user] : c.members,
        };
      }
      return c;
    })
  );

  return null;
}