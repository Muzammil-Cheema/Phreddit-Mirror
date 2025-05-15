import { createContext, useContext, useState } from "react";

const PageContext = createContext();

export function PageProvider({ children }) {
    const [currentPage, setCurrentPage] = useState("welcome");
    const [repliedToObjectID, setRepliedToObjectID] = useState(null);
    const [repliedToPostID, setRepliedToPostID] = useState(null);

    return (
        <PageContext.Provider value={{ currentPage, setCurrentPage, 
        repliedToObjectID, setRepliedToObjectID, 
        repliedToPostID, setRepliedToPostID
        }}>
            {children}
        </PageContext.Provider>
    );
}

export function usePageContext() {
    return useContext(PageContext);
}