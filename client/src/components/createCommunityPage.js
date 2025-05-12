import '../stylesheets/createPages.css';
import { useRef } from "react";
import { useDataContext } from './dataContext';
import { useUserContext } from './userContext';
import { TextBox, SubmitButton } from './formSubmission';

export default function CreateCommunityPage() {
    const { createCommunity } = useDataContext();
    const { user } = useUserContext();
    let triggerNameError = useRef(() => {});
    const validations = [];
    const NameRef = useRef(null);
    const DescRef = useRef(null);
    // const CreatorRef = useRef(null);

    //Undefined is used to stay on page. Null is used to defer to SubmitButton navigation 
    async function doCreate() {
      try {
        const created = await createCommunity({
          name:        NameRef.current.value.trim(),
          description: DescRef.current.value.trim(),
          members:     [user.displayName],
          createdBy:   user._id,
        });
        return null; // We dont want to override any navigation manually. 
      } catch (err) {
        if (err.field === 'name') {
          console.log(err.message);
          triggerNameError.current(err.message);
          return undefined; // stay on this page
        }
        alert(err.message || 'Could not create community');
        return undefined;
      }
    }

    return (
      <div className="create-page">
        <h1 className="create-header">Create A New Community</h1>

        <TextBox 
            labelText="Community Name *" 
            placeholderText="Enter the Community Name (100 character max)" 
            maxLength={100} 
            inputRef={NameRef} 
            addValidation={({ validateInput, triggerError }) => {
              validations.push({ validateInput, triggerError });
              triggerNameError.current = triggerError;
            }} 
        />
        <TextBox 
            labelText="Community Description *" 
            placeholderText="Enter the Community Description (500 character max)" 
            maxLength={500} 
            inputRef={DescRef} 
            addValidation={(f) => validations.push(f)}
        />
        {/* <TextBox 
            labelText="Community Creator *" 
            placeholderText="Enter the Creator's (your) name" 
            maxLength={-1} 
            inputRef={CreatorRef} 
            addValidation={(f) => validations.push(f)}
        /> */}

        <SubmitButton 
            innerText="Engender Community" 
            validations={validations} 
            updateOnSuccess={doCreate}
        />
      </div>
    );
}

// Helper function to validate hyperlinks in the description.
function validateHyperlinks(text) {
  // Regex to match markdown-style hyperlinks: [link text](URL)
  const regex = /\[([^\]]*)\]\(([^)]+)\)/g;
  let match;
  while ((match = regex.exec(text)) !== null) {
    // match[1] is the hyperlink text, match[2] is the URL.
    if (match[1].trim() === "") {
      return "The hyperlink text cannot be empty.";
    }
    if (match[2].trim() === "") {
      return "The hyperlink URL cannot be empty.";
    }
    if (!/^https?:\/\//.test(match[2].trim())) {
      return "The hyperlink URL must start with http:// or https://.";
    }
  }
  return "";
}

async function addCommunity({ createCommunity }, [communityNameRef, communityDescRef], {user}) {
  const communityName = communityNameRef.current.value.trim();
  const communityDesc = communityDescRef.current.value.trim();

  // Validate the description for hyperlinks.
  const hyperlinkError = validateHyperlinks(communityDesc);
  if (hyperlinkError) {
    alert(hyperlinkError);
    return null; 
  }

  const createdCom = await createCommunity({name: communityName, description: communityDesc, members: [user.displayName], createdBy: user._id});
  return createdCom._id;
}


