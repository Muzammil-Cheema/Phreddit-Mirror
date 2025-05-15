// import { useContext } from "react";
import { useDataContext } from './dataContext.js';

export default function SortingButtons() {
    const {sortNewest, sortOldest, sortActive} = useSorting();

    return <div className="post-buttons">
      {/* <button onClick={sortNewest}> Newest </button> */}
        <NewestButton onClick={sortNewest} />
        <OldestButton onClick={sortOldest} />
        <ActiveButton onClick={sortActive} />
    </div>;
}

const NewestButton = ({onClick}) => {
    return <button onClick={onClick}> Newest </button>;
}
const OldestButton = ({onClick}) => {
    return <button onClick={onClick}> Oldest </button>;
}
const ActiveButton = ({onClick}) => {
    return <button onClick={onClick}> Active </button>;
}

export const useSorting = () => {  
    const {data, updatePosts} = useDataContext();
    const posts = data.posts;

    const sortNewest = () => {
      const sortedPosts = [...posts].sort((a, b) => b.postedDate - a.postedDate);
      updatePosts(sortedPosts);
    };
  
    const sortOldest = () => {
      const sortedPosts = [...posts].sort((a, b) => a.postedDate - b.postedDate);
      updatePosts(sortedPosts);
    };

    const sortActive = () => {
        const sortedPosts = [...posts].sort((a, b) => {
          const aHas = a.commentIDs.length > 0;
          const bHas = b.commentIDs.length > 0;
      
          if (aHas && !bHas) return -1;
          if (!aHas && bHas) return 1;
      
          if (aHas && bHas) {
            const mostA = getMostRecent(a, data.comments);
            const mostB = getMostRecent(b, data.comments);
            if (mostA !== mostB) return mostB - mostA;
          }
      
          return new Date(b.postedDate).getTime() - new Date(a.postedDate).getTime();
        });
      
        updatePosts(sortedPosts);
      };

      function getMostRecent(post, allComments) {
        let mostRecent = new Date(post.postedDate).getTime();
      
        post.commentIDs.forEach(id => {
          const cm = allComments.find(c => c._id.toString() === id.toString());
          if (cm) {
            const t = new Date(cm.commentedDate).getTime();
            if (t > mostRecent) mostRecent = t;
          }
        });
      
        return mostRecent;
      }
  
    return { sortNewest, sortOldest, sortActive };
};

