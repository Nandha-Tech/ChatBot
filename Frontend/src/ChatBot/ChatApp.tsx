import React, { useState, useRef, useEffect, type JSX } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { toast } from "react-toastify";
import axios from "axios";
import {
  Box,
  Drawer,
  AppBar,
  Toolbar,
  Typography,
  IconButton,
  Button,
  TextField,
  Avatar,
  Menu,
  MenuItem,
  Select,
  FormControl,
  InputAdornment,
  Divider,
  Modal,
  Fade,
  styled,
  Badge,
  Chip,
} from "@mui/material";
import {
  Search,
  MoreHoriz,
  Add,
  Send,
  KeyboardArrowDown,
  MoreVert,
  AttachFile,
  Close,
  Image as ImageIcon,
  Description as DocumentIcon,
  PictureAsPdf as PdfIcon,
  PlayArrow as VideoIcon,
  InsertDriveFile as GenericFileIcon,
  ContentCopy as ContentCopyIcon,
  Share as ShareIcon,
  DarkMode,
  LightMode,
  Settings,
  Logout,
  Person,
} from "@mui/icons-material";
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { atomOneDark } from 'react-syntax-highlighter/dist/esm/styles/hljs';
import sanitizeHtml from 'sanitize-html';

// Styled Components
const GradientButton = styled(Button)(({ theme }) => ({
  background: 'linear-gradient(45deg, #6e45e2 0%, #88d3ce 100%)',
  color: 'white',
  fontWeight: 600,
  borderRadius: '12px',
  padding: '8px 16px',
  textTransform: 'none',
  boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
  '&:hover': {
    background: 'linear-gradient(45deg, #6e45e2 30%, #88d3ce 90%)',
    boxShadow: '0 6px 8px rgba(0,0,0,0.15)',
  },
}));

const MessageBubble = styled(Box)(({ theme, sender }) => ({
  maxWidth: '70%',
  padding: '12px 16px',
  borderRadius: sender === 'user' ? '18px 18px 4px 18px' : '18px 18px 18px 4px',
  backgroundColor: sender === 'user' ? '#6e45e2' : '#2d3748',
  color: sender === 'user' ? 'white' : '#e2e8f0',
  marginBottom: '12px',
  wordWrap: 'break-word',
  boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
  lineHeight: '1.5',
}));

const FileChip = styled(Chip)(({ theme }) => ({
  margin: '4px',
  backgroundColor: '#4a5568',
  color: 'white',
  '&:hover': {
    backgroundColor: '#2d3748',
  },
}));

// Interfaces
interface UploadedFile {
  id: string;
  file: File;
  previewUrl: string | null;
  type: string;
}

interface ChatMessage {
  id: string;
  text: string;
  sender: "user" | "assistant";
  files?: UploadedFile[];
  timestamp?: Date;
}

interface ChatItem {
  id: string;
  title: string;
  messages: ChatMessage[];
  unread?: boolean;
}

interface PreviewModalProps {
  open: boolean;
  onClose: () => void;
  file: UploadedFile | null;
}

interface ShareModalProps {
  open: boolean;
  onClose: () => void;
  shareLink: string;
}

// Helper Components
const getIconForFileType = (fileType: string) => {
  const iconMap: Record<string, JSX.Element> = {
    "image/": <ImageIcon fontSize="small" />,
    "application/pdf": <PdfIcon fontSize="small" />,
    "video/": <VideoIcon fontSize="small" />,
    "text/": <DocumentIcon fontSize="small" />,
    document: <DocumentIcon fontSize="small" />,
  };
  const match = Object.keys(iconMap).find((key) => fileType.includes(key));
  return match ? iconMap[match] : <GenericFileIcon fontSize="small" />;
};

const PreviewModal: React.FC<PreviewModalProps> = ({ open, onClose, file }) => {
  if (!file) return null;
  return (
    <Modal open={open} onClose={onClose} closeAfterTransition>
      <Fade in={open}>
        <Box
          sx={{
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            width: "auto",
            maxWidth: "90vw",
            maxHeight: "90vh",
            bgcolor: "#1a202c",
            boxShadow: 24,
            p: 2,
            borderRadius: 2,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            outline: "none",
          }}
        >
          <IconButton
            onClick={onClose}
            sx={{ position: "absolute", top: 8, right: 8, color: "white" }}
          >
            <Close />
          </IconButton>
          <Typography variant="h6" component="h2" mb={1} color="white">
            {file.file.name}
          </Typography>
          {file.type.startsWith("image/") && file.previewUrl ? (
            <img
              src={file.previewUrl}
              alt="Image Preview"
              style={{ maxWidth: "100%", maxHeight: "80vh", objectFit: "contain" }}
            />
          ) : file.type.startsWith("video/") && file.previewUrl ? (
            <video
              controls
              src={file.previewUrl}
              style={{ maxWidth: "100%", maxHeight: "80vh" }}
            />
          ) : (
            <Box sx={{ p: 2, textAlign: "center", color: "white" }}>
              {getIconForFileType(file.type)}
              <Typography mt={1}>
                Preview not available for this file type.
              </Typography>
              <Typography variant="caption" color="gray">
                File size: {(file.file.size / (1024 * 1024)).toFixed(2)} MB
              </Typography>
            </Box>
          )}
        </Box>
      </Fade>
    </Modal>
  );
};

const ShareModal: React.FC<ShareModalProps> = ({
  open,
  onClose,
  shareLink,
}) => {
  const handleCopyLink = () => {
    navigator.clipboard.writeText(shareLink);
    toast.success("Link copied to clipboard!");
  };
  const handleShareVia = () => {
    if (navigator.share) {
      navigator
        .share({
          title: "Check out this chat!",
          text: "Here's a link to our conversation:",
          url: shareLink,
        })
        .catch((error) => console.error("Error sharing:", error));
    }
  };
  return (
    <Modal open={open} onClose={onClose} closeAfterTransition>
      <Fade in={open}>
        <Box
          sx={{
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            bgcolor: "#1a202c",
            boxShadow: 24,
            p: 4,
            borderRadius: 2,
            outline: "none",
            minWidth: 300,
            maxWidth: 400,
            textAlign: "center",
            color: "white",
          }}
        >
          <Typography variant="h6" component="h2" mb={2}>
            Share Chat
          </Typography>
          <TextField
            fullWidth
            variant="outlined"
            label="Shareable Link"
            value={shareLink}
            InputProps={{
              readOnly: true,
              sx: { color: 'white' },
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton onClick={handleCopyLink} edge="end" sx={{ color: 'white' }}>
                    <ContentCopyIcon />
                  </IconButton>
                </InputAdornment>
              ),
            }}
            sx={{ mb: 2, input: { color: 'white' } }}
          />
          <GradientButton
            startIcon={<ShareIcon />}
            onClick={handleShareVia}
            fullWidth
            sx={{ mb: 2 }}
          >
            Share via...
          </GradientButton>
          <Button variant="outlined" onClick={onClose} fullWidth sx={{ color: 'white', borderColor: 'white' }}>
            Close
          </Button>
        </Box>
      </Fade>
    </Modal>
  );
};

const TypingIndicator: React.FC = () => {
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
      <Box
        sx={{
          width: 8,
          height: 8,
          borderRadius: '50%',
          backgroundColor: '#718096',
          animation: 'pulse 1.5s infinite ease-in-out',
        }}
      />
      <Box
        sx={{
          width: 8,
          height: 8,
          borderRadius: '50%',
          backgroundColor: '#718096',
          animation: 'pulse 1.5s infinite ease-in-out',
          animationDelay: '0.3s',
        }}
      />
      <Box
        sx={{
          width: 8,
          height: 8,
          borderRadius: '50%',
          backgroundColor: '#718096',
          animation: 'pulse 1.5s infinite ease-in-out',
          animationDelay: '0.6s',
        }}
      />
      <style>
        {`
          @keyframes pulse {
            0%, 100% { transform: scale(1); opacity: 1; }
            50% { transform: scale(1.2); opacity: 0.5; }
          }
        `}
      </style>
    </Box>
  );
};

const CodeBlock: React.FC<{
  code: string;
}> = ({ code }) => {
  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    toast.success("Code copied to clipboard!");
  };

  return (
    <Box
      sx={{
        backgroundColor: "#1a202c",
        borderRadius: 2,
        p: 2,
        mt: 1,
        position: "relative",
        fontFamily: "'Fira Code', monospace",
      }}
    >
      <Box sx={{ display: "flex", justifyContent: "flex-end", mb: 1 }}>
        <IconButton size="small" onClick={handleCopy} sx={{ color: 'white' }}>
          <ContentCopyIcon fontSize="small" />
        </IconButton>
      </Box>
      <SyntaxHighlighter
        language="javascript"
        style={atomOneDark}
        customStyle={{
          margin: 0,
          background: "transparent",
          fontFamily: "'Fira Code', monospace",
          fontSize: "14px",
        }}
      >
        {code}
      </SyntaxHighlighter>
    </Box>
  );
};

const formatMessageText = (text: string): string => {
  let formatted = text
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.*?)\*/g, '<em>$1</em>')
    .replace(/_(.*?)_/g, '<u>$1</u>')
    .replace(/```([\s\S]*?)```/g, '<pre><code>$1</code></pre>')
    .replace(/`([^`]+)`/g, '<code>$1</code>');

  return sanitizeHtml(formatted, {
    allowedTags: ['strong', 'em', 'u', 'pre', 'code'],
    allowedAttributes: {},
  });
};

const ChatApp: React.FC = () => {
  // State
  const [darkMode, setDarkMode] = useState(true);
  const [isSending, setIsSending] = useState(false);
  const [loadingStates, setLoadingStates] = useState<{ [key: string]: boolean }>({});
  const [sidebarVisible, setSidebarVisible] = useState(true);
  const [searchVisible, setSearchVisible] = useState(false);
  const [originalChatItems, setOriginalChatItems] = useState<ChatItem[]>([]);
  const [displayedChatItems, setDisplayedChatItems] = useState<ChatItem[]>([]);
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);
  const [currentChatId, setCurrentChatId] = useState<string | null>(null);
  const [currentMessage, setCurrentMessage] = useState("");
  const [editingChatId, setEditingChatId] = useState<string | null>(null);
  const [editedChatTitle, setEditedChatTitle] = useState("");
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [shareLink, setShareLink] = useState("");
  const [previewModalOpen, setPreviewModalOpen] = useState(false);
  const [selectedFileForPreview, setSelectedFileForPreview] = useState<UploadedFile | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [chatWithFile, setChatWithFile] = useState(false);
  const [isSharedView, setIsSharedView] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isTyping, setIsTyping] = useState<{ [key: string]: boolean }>({});
  const [welcomeScreen, setWelcomeScreen] = useState(false);
  const [isNewLogin, setIsNewLogin] = useState(false);
  
  const user = JSON.parse(localStorage.getItem("chatUser") || "{}");
  const useremail = localStorage.getItem("email");
  const navigate = useNavigate();
  const location = useLocation();

  // Refs
  const fileInputRef = useRef<HTMLInputElement>(null);
  const chatAreaRef = useRef<HTMLDivElement>(null);
  const renameInputRef = useRef<HTMLInputElement>(null);

  // Menu states
  const [chatMenuAnchor, setChatMenuAnchor] = useState<null | HTMLElement>(null);
  const [profileAnchorEl, setProfileAnchorEl] = useState<null | HTMLElement>(null);
  const [selectedChatIdForMenu, setSelectedChatIdForMenu] = useState<string | null>(null);

  // Get current chat messages
  const currentChat = originalChatItems.find((chat) => chat.id === currentChatId);
  const messages = currentChat?.messages || [];

  // Effects
  useEffect(() => {
    if (chatAreaRef.current) {
      chatAreaRef.current.scrollTop = chatAreaRef.current.scrollHeight;
    }
  }, [messages, loadingStates[currentChatId || ""]]);

  useEffect(() => {
    if (editingChatId !== null && renameInputRef.current) {
      renameInputRef.current.focus();
      renameInputRef.current.select();
    }
  }, [editingChatId]);

  // Initialize chat session or load shared chat
  useEffect(() => {
    const checkAuthAndInitialize = async () => {
      setIsLoading(true);
      const urlParams = new URLSearchParams(location.search);
      const sharedToken = urlParams.get("token");
      const sharedUserId = urlParams.get("user_id");
      const accessToken = localStorage.getItem("access_token");
      const userId = localStorage.getItem("user_id");
      const lastLoginTime = localStorage.getItem("lastLoginTime");
      const currentTime = Date.now();
      const oneHour = 60 * 60 * 1000;

      if (!lastLoginTime || (currentTime - parseInt(lastLoginTime) > oneHour)) {
        setIsNewLogin(true);
        setWelcomeScreen(true);
        localStorage.removeItem("current_session");
      }

      if (sharedToken && sharedUserId) {
        setIsSharedView(true);
        setWelcomeScreen(false);
        await loadSharedChatHistory(sharedToken, sharedUserId);
      } else if (!userId || !accessToken) {
        navigate("/signin", { replace: true });
        setIsLoading(false);
        return;
      } else {
        await initializeChatSession();
        if (!isNewLogin) {
          const savedSession = localStorage.getItem("current_session");
          if (savedSession) {
            setCurrentChatId(savedSession);
            setWelcomeScreen(false);
            await loadChatHistory(savedSession);
          }
        }
      }

      localStorage.setItem("lastLoginTime", currentTime.toString());
      setIsLoading(false);
    };

    checkAuthAndInitialize();
  }, [location, navigate, isNewLogin]);

  // Handle search functionality
  useEffect(() => {
    if (searchQuery.trim() === "") {
      setDisplayedChatItems(originalChatItems);
    } else {
      const filtered = originalChatItems.filter((chat) =>
        chat.title.toLowerCase().includes(searchQuery.toLowerCase())
      );
      setDisplayedChatItems(filtered);
    }
  }, [searchQuery, originalChatItems]);

  // API Functions
  const initializeChatSession = async () => {
    const userId = localStorage.getItem("user_id");
    const accessToken = localStorage.getItem("access_token");

    if (!userId || !accessToken) {
      navigate("/signin", { replace: true });
      return;
    }

    try {
      const sessionsResponse = await axios.get(
        `http://127.0.0.1:8000/get_chat_sessions?user_id=${userId}`,
        {
          headers: { Authorization: `Bearer ${accessToken}` },
        }
      );

      const sessions = sessionsResponse.data.sessions.map((session: any) => ({
        id: session.session_id,
        title: session.title,
        messages: [],
        unread: false,
      }));

      setOriginalChatItems(sessions);
      setDisplayedChatItems(sessions);
      setLoadingStates(sessions.reduce((acc: { [key: string]: boolean }, session: ChatItem) => {
        acc[session.id] = false;
        return acc;
      }, {}));
    } catch (error) {
      console.error("Error initializing chat session:", error);
      navigate("/signin", { replace: true });
    }
  };

  const createNewChatSession = async () => {
    const userId = localStorage.getItem("user_id");
    const accessToken = localStorage.getItem("access_token");

    if (!userId || !accessToken) {
      navigate("/signin", { replace: true });
      return;
    }

    try {
      const response = await axios.post(
        "http://127.0.0.1:8000/create_chat_session",
        { user_id: userId },
        {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${accessToken}`,
          },
        }
      );

      const data = response.data;
      if (data.session_id) {
        const newChat: ChatItem = {
          id: data.session_id,
          title: "New Chat",
          messages: [],
        };

        setOriginalChatItems((prev) => [newChat, ...prev]);
        setDisplayedChatItems((prev) => [newChat, ...prev]);
        setLoadingStates((prev) => ({ ...prev, [data.session_id]: false }));
        setCurrentChatId(data.session_id);
        setWelcomeScreen(false);
        localStorage.setItem("current_session", data.session_id);
      }
    } catch (error) {
      console.error("Error creating new chat session:", error);
    }
  };

  const loadChatHistory = async (sessionId: string) => {
    const userId = localStorage.getItem("user_id");
    const accessToken = localStorage.getItem("access_token");

    if (!userId || !accessToken || !sessionId) return false;

    try {
      const response = await axios.get(
        `http://127.0.0.1:8000/get_chat_history?user_id=${userId}&session_id=${sessionId}`,
        {
          headers: { Authorization: `Bearer ${accessToken}` },
        }
      );

      const data = response.data;
      if (data.history && data.history.length > 0) {
        const messages = data.history.map((msg: any, index: number) => ({
          id: `msg-${index}`,
          text: msg.content,
          sender: msg.role as "user" | "assistant",
          timestamp: new Date(msg.timestamp || Date.now()),
        }));

        setOriginalChatItems((prev) =>
          prev.map((chat) =>
            chat.id === sessionId ? { ...chat, messages, unread: false } : chat
          )
        );
        return true;
      }
      return false;
    } catch (error) {
      console.error("Error loading chat history:", error);
      return false;
    }
  };

  const loadSharedChatHistory = async (token: string, userId: string) => {
    try {
      const response = await axios.get(
        `http://127.0.0.1:8000/view_shared_chat?token=${token}&user_id=${userId}`
      );
      const data = response.data;

      if (data.history && data.history.length > 0) {
        const messages = data.history.map((msg: any, index: number) => ({
          id: `msg-${index}`,
          text: msg.content,
          sender: msg.role as "user" | "assistant",
          timestamp: new Date(msg.timestamp || Date.now()),
        }));

        const sharedChat: ChatItem = {
          id: token,
          title: "Shared Chat",
          messages,
        };

        setOriginalChatItems([sharedChat]);
        setDisplayedChatItems([sharedChat]);
        setLoadingStates({ [token]: false });
        setCurrentChatId(token);
      } else {
        setOriginalChatItems([]);
        setDisplayedChatItems([]);
        setLoadingStates({});
        setCurrentChatId(null);
      }
    } catch (error) {
      console.error("Error loading shared chat history:", error);
    }
  };

  // Handlers
  const handleChatClick = async (chatId: string) => {
    setWelcomeScreen(false);
    setCurrentChatId(chatId);
    localStorage.setItem("current_session", chatId);
    await loadChatHistory(chatId);
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    const accessToken = localStorage.getItem("access_token");
    if (!accessToken) {
      navigate("/signin", { replace: true });
      return;
    }

    const newFiles: UploadedFile[] = [];
    for (const file of Array.from(files)) {
      const formData = new FormData();
      formData.append("file", file);

      try {
        const response = await axios.post(
          "http://127.0.0.1:8000/upload_file",
          formData,
          {
            headers: {
              Authorization: `Bearer ${accessToken}`,
              "Content-Type": "multipart/form-data",
            },
          }
        );

        const data = response.data;
        if (!data.error) {
          newFiles.push({
            id: URL.createObjectURL(file),
            file,
            previewUrl:
              file.type.startsWith("image/") || file.type.startsWith("video/")
                ? URL.createObjectURL(file)
                : null,
            type: file.type,
          });
        }
      } catch (error) {
        console.error("File upload failed:", error);
      }
    }

    setUploadedFiles((prev) => [...prev, ...newFiles]);
    setChatWithFile(true);
    e.target.value = "";
  };

  const handleRemoveFile = (fileId: string) => {
    setUploadedFiles((prev) =>
      prev.filter((file) => {
        if (file.id === fileId && file.previewUrl) {
          URL.revokeObjectURL(file.previewUrl);
        }
        return file.id !== fileId;
      })
    );
    if (uploadedFiles.length === 1) {
      setChatWithFile(false);
    }
  };

  const handlePreviewFile = (file: UploadedFile) => {
    setSelectedFileForPreview(file);
    setPreviewModalOpen(true);
  };

  const handleSendMessage = async () => {
    if (!currentMessage.trim() && uploadedFiles.length === 0) return;
    if (isSending) return;

    setIsSending(true);
    if (currentChatId) {
      setLoadingStates((prev) => ({ ...prev, [currentChatId]: true }));
    }

    const userId = localStorage.getItem("user_id");
    const accessToken = localStorage.getItem("access_token");

    if (!userId || !accessToken) {
      navigate("/signin", { replace: true });
      setIsSending(false);
      if (currentChatId) {
        setLoadingStates((prev) => ({ ...prev, [currentChatId]: false }));
      }
      return;
    }

    let sessionId = currentChatId;

    if (!sessionId) {
      try {
        const response = await axios.post(
          "http://127.0.0.1:8000/create_chat_session",
          { user_id: userId },
          {
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${accessToken}`,
            },
          }
        );

        const data = response.data;
        if (data.session_id) {
          sessionId = data.session_id;
          const newChat: ChatItem = {
            id: data.session_id,
            title: "New Chat",
            messages: [],
          };

          setOriginalChatItems((prev) => [newChat, ...prev]);
          setDisplayedChatItems((prev) => [newChat, ...prev]);
          setLoadingStates((prev) => ({ ...prev, [data.session_id]: true }));
          setCurrentChatId(data.session_id);
          setWelcomeScreen(false);
          localStorage.setItem("current_session", data.session_id);
        } else {
          setIsSending(false);
          if (currentChatId) {
            setLoadingStates((prev) => ({ ...prev, [currentChatId]: false }));
          }
          return;
        }
      } catch (error) {
        console.error("Error creating new chat session:", error);
        setIsSending(false);
        if (currentChatId) {
          setLoadingStates((prev) => ({ ...prev, [currentChatId]: false }));
        }
        return;
      }
    }

    const userMessage: ChatMessage = {
      id: `msg-${Date.now()}-user`,
      text: currentMessage.trim(),
      sender: "user",
      files: uploadedFiles.length > 0 ? [...uploadedFiles] : undefined,
      timestamp: new Date(),
    };

    setOriginalChatItems((prev) =>
      prev.map((chat) =>
        chat.id === sessionId
          ? { ...chat, messages: [...chat.messages, userMessage] }
          : chat
      )
    );

    setCurrentMessage("");
    setUploadedFiles([]);
    setChatWithFile(false);

    try {
      const endpoint = chatWithFile
        ? "http://127.0.0.1:8000/chat_with_file"
        : "http://127.0.0.1:8000/chat";

      const response = await axios.post(
        endpoint,
        {
          user_id: userId,
          message: userMessage.text,
          model: "llama3.2-vision",
          session_id: sessionId,
        },
        {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${accessToken}`,
          },
        }
      );

      const data = response.data;

      const assistantMessage: ChatMessage = {
        id: `msg-${Date.now()}-assistant`,
        text: data.response || "Error processing request.",
        sender: "assistant",
        timestamp: new Date(),
      };

      if (sessionId) {
        setLoadingStates((prev) => ({ ...prev, [sessionId]: false }));
      }
      setIsTyping((prev) => ({ ...prev, [assistantMessage.id]: true }));

      setOriginalChatItems((prev) =>
        prev.map((chat) =>
          chat.id === sessionId
            ? {
                ...chat,
                messages: [...chat.messages, assistantMessage],
                title: data.isFirstMessage && data.newTitle ? data.newTitle : chat.title,
              }
            : chat
        )
      );

      if (data.isFirstMessage && data.newTitle) {
        setDisplayedChatItems((prev) =>
          prev.map((chat) =>
            chat.id === sessionId ? { ...chat, title: data.newTitle } : chat
          )
        );
      }
    } catch (error) {
      console.error("Error sending message:", error);
      if (sessionId) {
        setLoadingStates((prev) => ({ ...prev, [sessionId]: false }));
      }
      const errorMessage: ChatMessage = {
        id: `msg-${Date.now()}-assistant`,
        text: "Error processing request.",
        sender: "assistant",
        timestamp: new Date(),
      };
      setOriginalChatItems((prev) =>
        prev.map((chat) =>
          chat.id === sessionId
            ? { ...chat, messages: [...chat.messages, errorMessage] }
            : chat
        )
      );
    }

    setIsSending(false);
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleChatMenuOpen = (e: React.MouseEvent<HTMLElement>, chatId: string) => {
    setChatMenuAnchor(e.currentTarget);
    setSelectedChatIdForMenu(chatId);
  };

  const handleChatMenuClose = () => {
    setChatMenuAnchor(null);
    setSelectedChatIdForMenu(null);
  };

  const handleStartRename = (chatId: string, currentTitle: string) => {
    setEditingChatId(chatId);
    setEditedChatTitle(currentTitle);
    handleChatMenuClose();
  };

  const handleSaveRename = (chatId: string) => {
    setOriginalChatItems((prev) =>
      prev.map((item) =>
        item.id === chatId ? { ...item, title: editedChatTitle } : item
      )
    );
    setDisplayedChatItems((prev) =>
      prev.map((item) =>
        item.id === chatId ? { ...item, title: editedChatTitle } : item
      )
    );
    setEditingChatId(null);
  };

  const handleDeleteChat = async () => {
    if (!selectedChatIdForMenu) {
      handleChatMenuClose();
      return;
    }

    const accessToken = localStorage.getItem("access_token");
    if (!accessToken) {
      navigate("/signin", { replace: true });
      handleChatMenuClose();
      return;
    }

    try {
      const response = await axios.delete(
        `http://127.0.0.1:8000/delete_chat_session?session_id=${selectedChatIdForMenu}`,
        {
          headers: { Authorization: `Bearer ${accessToken}` },
        }
      );

      const data = response.data;
      if (data.success) {
        const updatedChats = originalChatItems.filter(
          (item) => item.id !== selectedChatIdForMenu
        );
        setOriginalChatItems(updatedChats);
        setDisplayedChatItems(updatedChats);
        setLoadingStates((prev) => {
          const newLoadingStates = { ...prev };
          delete newLoadingStates[selectedChatIdForMenu];
          return newLoadingStates;
        });

        if (selectedChatIdForMenu === currentChatId) {
          if (updatedChats.length > 0) {
            setCurrentChatId(updatedChats[0].id);
            localStorage.setItem("current_session", updatedChats[0].id);
            await loadChatHistory(updatedChats[0].id);
          } else {
            setCurrentChatId(null);
            setWelcomeScreen(true);
            localStorage.removeItem("current_session");
          }
        }
      }
    } catch (error: any) {
      console.error("Error deleting chat session:", error);
      if (error.response?.status === 401) {
        navigate("/signin", { replace: true });
      }
    }

    handleChatMenuClose();
  };

  const handleShareChat = async () => {
    if (selectedChatIdForMenu) {
      const accessToken = localStorage.getItem("access_token");
      if (!accessToken) {
        navigate("/signin", { replace: true });
        return;
      }

      try {
        const response = await axios.post(
          "http://127.0.0.1:8000/generate_share_link",
          { session_id: selectedChatIdForMenu },
          {
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${accessToken}`,
            },
          }
        );

        const data = response.data;
        if (response.status === 200) {
          setShareLink(data.share_link);
          setShareModalOpen(true);
        }
      } catch (error) {
        console.error("Error generating share link:", error);
      }
    }
    handleChatMenuClose();
  };

  const handleProfileMenuOpen = (e: React.MouseEvent<HTMLElement>) => {
    setProfileAnchorEl(e.currentTarget);
  };

  const handleProfileMenuClose = () => {
    setProfileAnchorEl(null);
  };

  const handleLogout = async () => {
    const accessToken = localStorage.getItem("access_token");
    try {
      await axios.get("http://127.0.0.1:8000/logout", {
        headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : {},
      });
    } catch (error) {
      console.error("Error during logout:", error);
    }

    localStorage.removeItem("chatUser");
    localStorage.removeItem("user_id");
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");
    localStorage.removeItem("current_session");
    localStorage.removeItem("lastLoginTime");
    setIsNewLogin(true);
    setWelcomeScreen(true);
    navigate("/signin", { replace: true });
  };

  const handleSearchClick = () => {
    setSearchVisible(true);
    setSearchQuery("");
  };

  const handleSearchCancel = () => {
    setSearchVisible(false);
    setSearchQuery("");
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
  };

  const toggleDarkMode = () => {
    setDarkMode(!darkMode);
  };

  const renderMessageContent = (message: ChatMessage) => {
    const codeBlockRegex = /```[\s\S]*?```/g;
    const stepRegex = /^\d+\.\s.*?(?=\n\d+\.\s|\n\n|$)/gm;
    const codeBlocks = message.text.match(codeBlockRegex);
    const steps = message.text.match(stepRegex);
    let textContent = message.text;

    if (steps) {
      textContent = message.text.replace(stepRegex, "");
    }

    if (codeBlocks) {
      const parts = textContent.split(codeBlockRegex);
      const codeContents = codeBlocks.map((block) => block.replace(/```/g, "").trim());

      return (
        <>
          {parts.map((part, index) => (
            <React.Fragment key={`part-${index}`}>
              {part && (
                <Typography
                  sx={{ mb: 1 }}
                  dangerouslySetInnerHTML={{ __html: formatMessageText(part) }}
                />
              )}
              {codeContents[index] && (
                <CodeBlock code={codeContents[index]} />
              )}
            </React.Fragment>
          ))}
          {steps && (
            <Box sx={{ mt: 2, pl: 2, borderLeft: "3px solid #6e45e2" }}>
              <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 1 }}>
                Steps:
              </Typography>
              {steps.map((step, index) => (
                <Typography
                  key={`step-${index}`}
                  sx={{ mb: 0.5 }}
                  dangerouslySetInnerHTML={{ __html: formatMessageText(step) }}
                />
              ))}
            </Box>
          )}
        </>
      );
    }

    return (
      <>
        {textContent && (
          <Typography
            sx={{ mb: steps ? 1 : 0 }}
            dangerouslySetInnerHTML={{ __html: formatMessageText(textContent) }}
          />
        )}
        {steps && (
          <Box sx={{ mt: 2, pl: 2, borderLeft: "3px solid #6e45e2" }}>
            <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 1 }}>
              Steps:
            </Typography>
            {steps.map((step, index) => (
              <Typography
                key={`step-${index}`}
                sx={{ mb: 0.5 }}
                dangerouslySetInnerHTML={{ __html: formatMessageText(step) }}
              />
            ))}
          </Box>
        )}
      </>
    );
  };

  const email: string = user?.email || "";
  const avatarLetter = email?.[0]?.toUpperCase() || "?";
  const name = email?.split("@")[0] || "User";

  if (isLoading) {
    return (
      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          height: "100vh",
          backgroundColor: darkMode ? "#1a202c" : "#f7fafc",
        }}
      >
        <Typography variant="h6" color={darkMode ? "white" : "text.primary"}>
          Loading...
        </Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ 
      display: "flex", 
      height: "100vh", 
      backgroundColor: darkMode ? "#1a202c" : "#f7fafc",
      color: darkMode ? "#e2e8f0" : "#1a202c",
    }}>
      <link 
        href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Fira+Code:wght@400;500&display=swap" 
        rel="stylesheet" 
      />
      
      {!isSharedView && (
        <Drawer
          variant="permanent"
          anchor="left"
          sx={{
            width: sidebarVisible ? 280 : 72,
            flexShrink: 0,
            "& .MuiDrawer-paper": {
              width: sidebarVisible ? 280 : 72,
              boxSizing: "border-box",
              bgcolor: darkMode ? "#2d3748" : "#ffffff",
              overflowX: "hidden",
              borderRight: darkMode ? "1px solid #4a5568" : "1px solid #e2e8f0",
              transition: 'width 0.3s ease',
            },
          }}
        >
          <Toolbar
            sx={{
              justifyContent: "space-between",
              px: 2,
              gap: 1,
              position: "sticky",
              top: 0,
              zIndex: 1,
              backgroundColor: darkMode ? "#2d3748" : "#ffffff",
              borderBottom: darkMode ? "1px solid #4a5568" : "1px solid #e2e8f0",
            }}
          >
            {sidebarVisible ? (
              <>
                <Box sx={{ display: "flex", alignItems: "center", minWidth: 0, cursor: "pointer" }}>
                  <img
                    src={darkMode ? "/Chat_Bot.png" : "/Chat_Bot.png"}
                    alt="Chatbot Logo"
                    style={{ width: 32, height: 32, flexShrink: 0 }}
                  />
                  <Typography variant="h6" sx={{ 
                    flexGrow: 1, 
                    ml: 1,
                    fontWeight: 700,
                    color: darkMode ? "white" : "#1a202c",
                  }}>
                    ChatBot
                  </Typography>
                </Box>
                <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                  <IconButton 
                    onClick={handleSearchClick} 
                    sx={{ flexShrink: 0, color: darkMode ? "white" : "#4a5568" }}
                  >
                    <Search />
                  </IconButton>
                  <IconButton
                    onClick={() => {
                      setSearchVisible(false);
                      setSidebarVisible(false);
                    }}
                    sx={{ flexShrink: 0, color: darkMode ? "white" : "#4a5568" }}
                  >
                    <MoreHoriz />
                  </IconButton>
                </Box>
              </>
            ) : (
              <Box
                sx={{ width: "100%", display: "flex", justifyContent: "center" }}
              >
                <IconButton 
                  onClick={() => setSidebarVisible(true)}
                  sx={{ color: darkMode ? "white" : "#4a5568" }}
                >
                  <MoreHoriz />
                </IconButton>
              </Box>
            )}
          </Toolbar>

          {sidebarVisible && searchVisible && (
            <Box sx={{ px: 2, pb: 1 }}>
              <TextField
                fullWidth
                variant="outlined"
                placeholder="Search chats..."
                size="small"
                value={searchQuery}
                onChange={handleSearchChange}
                InputProps={{
                  sx: {
                    backgroundColor: darkMode ? "#4a5568" : "#edf2f7",
                    color: darkMode ? "white" : "#1a202c",
                    borderRadius: 2,
                  },
                  startAdornment: (
                    <InputAdornment position="start">
                      <Search sx={{ color: darkMode ? "#a0aec0" : "#718096" }} />
                    </InputAdornment>
                  ),
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton 
                        size="small" 
                        onClick={handleSearchCancel}
                        sx={{ color: darkMode ? "#a0aec0" : "#718096" }}
                      >
                        <Close fontSize="small" />
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
              />
            </Box>
          )}

          <Box sx={{ p: 2 }}>
            <GradientButton
              startIcon={sidebarVisible && <Add />}
              onClick={createNewChatSession}
              fullWidth
            >
              {sidebarVisible ? "New Chat" : <Add />}
            </GradientButton>

            {sidebarVisible && displayedChatItems.length > 0 && (
              <Typography variant="caption" sx={{ 
                color: darkMode ? "#a0aec0" : "#718096", 
                px: 1,
                display: 'block',
                mt: 2,
                mb: 1,
              }}>
                Recent Chats
              </Typography>
            )}

            {displayedChatItems.map((item) => (
              <Box
                key={item.id}
                onClick={() => handleChatClick(item.id)}
                sx={{
                  display: "flex",
                  justifyContent: sidebarVisible ? "space-between" : "center",
                  alignItems: "center",
                  p: 1,
                  mt: 0.5,
                  borderRadius: 2,
                  bgcolor: item.id === currentChatId ? 
                    (darkMode ? "#4a5568" : "#e2e8f0") : 
                    "transparent",
                  "&:hover": { 
                    bgcolor: darkMode ? "#4a5568" : "#e2e8f0" 
                  },
                  cursor: "pointer",
                  position: 'relative',
                }}
              >
                {sidebarVisible ? (
                  editingChatId === item.id ? (
                    <TextField
                      inputRef={renameInputRef}
                      variant="outlined"
                      size="small"
                      value={editedChatTitle}
                      onChange={(e) => setEditedChatTitle(e.target.value)}
                      onBlur={() => handleSaveRename(item.id)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") handleSaveRename(item.id);
                        if (e.key === "Escape") setEditingChatId(null);
                      }}
                      sx={{
                        flexGrow: 1,
                        mr: 1,
                        "& .MuiOutlinedInput-root": {
                          height: 30,
                          padding: "0 8px",
                          borderRadius: 1,
                          backgroundColor: darkMode ? '#4a5568' : '#ffffff',
                        },
                        "& fieldset": { border: "none" },
                      }}
                    />
                  ) : (
                    <>
                      <Typography 
                        variant="body2" 
                        sx={{ 
                          flexGrow: 1, 
                          pr: 1,
                          color: darkMode ? "white" : "#1a202c",
                          fontWeight: item.unread ? 600 : 400,
                        }}
                      >
                        {item.title}
                      </Typography>
                      <IconButton
                        size="small"
                        onClick={(e) => handleChatMenuOpen(e, item.id)}
                        sx={{ color: darkMode ? "#a0aec0" : "#718096" }}
                      >
                        <MoreHoriz fontSize="small" />
                      </IconButton>
                    </>
                  )
                ) : (
                  <MoreHoriz sx={{ color: darkMode ? "#a0aec0" : "#718096" }} />
                )}
                {item.unread && (
                  <Box sx={{
                    position: 'absolute',
                    right: 8,
                    top: 8,
                    width: 8,
                    height: 8,
                    borderRadius: '50%',
                    backgroundColor: '#6e45e2',
                  }} />
                )}
              </Box>
            ))}

            <Menu
              anchorEl={chatMenuAnchor}
              open={Boolean(chatMenuAnchor)}
              onClose={handleChatMenuClose}
              anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
              transformOrigin={{ vertical: "top", horizontal: "right" }}
              PaperProps={{
                sx: {
                  borderRadius: 2,
                  minWidth: 160,
                  padding: 1,
                  bgcolor: darkMode ? '#2d3748' : '#ffffff',
                  boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
                  border: darkMode ? '1px solid #4a5568' : '1px solid #e2e8f0',
                },
              }}
            >
              <MenuItem
                sx={{ 
                  fontSize: 14,
                  py: 1,
                  color: darkMode ? '#e2e8f0' : '#1a202c',
                }}
                onClick={() =>
                  selectedChatIdForMenu &&
                  handleStartRename(
                    selectedChatIdForMenu,
                    originalChatItems.find(
                      (item) => item.id === selectedChatIdForMenu
                    )?.title || ""
                  )
                }
              >
                Rename
              </MenuItem>
              <MenuItem 
                sx={{ 
                  fontSize: 14,
                  py: 1,
                  color: darkMode ? '#e2e8f0' : '#1a202c',
                }} 
                onClick={handleShareChat}
              >
                Share
              </MenuItem>
              <Divider sx={{ 
                my: 0.5,
                bgcolor: darkMode ? '#4a5568' : '#e2e8f0',
              }} />
              <MenuItem 
                sx={{ 
                  fontSize: 14,
                  py: 1,
                  color: '#e53e3e',
                }} 
                onClick={handleDeleteChat}
              >
                Delete
              </MenuItem>
            </Menu>
          </Box>

          <Box
            sx={{
              position: "fixed",
              bottom: 0,
              left: 0,
              width: sidebarVisible ? 240 : 72,
              bgcolor: darkMode ? "#2d3748" : "#ffffff",
              p: 2,
              display: "flex",
              alignItems: "center",
              justifyContent: sidebarVisible ? "flex-start" : "center",
              gap: 2,
              zIndex: 1300,
              borderTop: darkMode ? "1px solid #4a5568" : "1px solid #e2e8f0",
            }}
          >
            <Badge
              overlap="circular"
              anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
              variant="dot"
              color="success"
            >
              <Avatar
                sx={{
                  height: 36,
                  width: 36,
                  bgcolor: '#6e45e2',
                  cursor: "pointer",
                }}
                onClick={handleProfileMenuOpen}
              >
                {avatarLetter}
              </Avatar>
            </Badge>
            {sidebarVisible && (
              <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                <Typography 
                  variant="body2" 
                  fontWeight="medium" 
                  noWrap
                  sx={{ color: darkMode ? "white" : "#1a202c" }}
                >
                  {name}
                </Typography>
                <Typography 
                  variant="caption" 
                  noWrap
                  sx={{ color: darkMode ? "#a0aec0" : "#718096" }}
                >
                  {useremail}
                </Typography>
              </Box>
            )}
          </Box>

          <Menu
            anchorEl={profileAnchorEl}
            open={Boolean(profileAnchorEl)}
            onClose={handleProfileMenuClose}
            anchorOrigin={{ vertical: "top", horizontal: "right" }}
            transformOrigin={{ vertical: "bottom", horizontal: "right" }}
            PaperProps={{
              sx: {
                borderRadius: 2,
                minWidth: 180,
                bgcolor: darkMode ? '#2d3748' : '#ffffff',
                boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
                border: darkMode ? '1px solid #4a5568' : '1px solid #e2e8f0',
                py: 0.5,
              },
            }}
          >
            <MenuItem 
              onClick={handleProfileMenuClose}
              sx={{ color: darkMode ? '#e2e8f0' : '#1a202c' }}
            >
              <Person fontSize="small" sx={{ mr: 1.5 }} />
              <Typography variant="body2">Profile</Typography>
            </MenuItem>
            <MenuItem 
              onClick={handleProfileMenuClose}
              sx={{ color: darkMode ? '#e2e8f0' : '#1a202c' }}
            >
              <Settings fontSize="small" sx={{ mr: 1.5 }} />
              <Typography variant="body2">Settings</Typography>
            </MenuItem>
            <Divider sx={{ 
              my: 0.5,
              bgcolor: darkMode ? '#4a5568' : '#e2e8f0',
            }} />
            <MenuItem 
              onClick={handleLogout}
              sx={{ color: '#e53e3e' }}
            >
              <Logout fontSize="small" sx={{ mr: 1.5 }} />
              <Typography variant="body2">Logout</Typography>
            </MenuItem>
          </Menu>
        </Drawer>
      )}

      <Box sx={{ 
        flex: 1, 
        display: "flex", 
        flexDirection: "column",
        backgroundColor: darkMode ? '#1a202c' : '#f7fafc',
      }}>
        <AppBar 
          position="static" 
          elevation={0}
          sx={{ 
            backgroundColor: darkMode ? '#1a202c' : '#ffffff',
            borderBottom: darkMode ? '1px solid #4a5568' : '1px solid #e2e8f0',
          }}
        >
          <Toolbar sx={{ 
            justifyContent: "space-between",
            minHeight: '64px !important',
          }}>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              {currentChat && (
                <Typography variant="h6" sx={{ 
                  fontWeight: 600,
                  color: darkMode ? 'white' : '#1a202c',
                }}>
                  {currentChat.title}
                </Typography>
              )}
            </Box>

            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <IconButton
                size="small"
                onClick={toggleDarkMode}
                sx={{ color: darkMode ? 'white' : '#4a5568' }}
              >
                {darkMode ? <LightMode /> : <DarkMode />}
              </IconButton>
              
              <FormControl variant="standard" size="small" sx={{ m: 0 }}>
                <Select
                  defaultValue="llama3.2-vision"
                  disableUnderline
                  IconComponent={KeyboardArrowDown}
                  sx={{
                    fontSize: 14,
                    fontWeight: 600,
                    padding: 0,
                    backgroundColor: "transparent",
                    m: 0,
                    color: darkMode ? 'white' : '#4a5568',
                    "& .MuiSelect-select": {
                      padding: "2px 28px 2px 0px",
                      minHeight: "unset",
                      fontWeight: 600,
                    },
                    "& fieldset": { border: "none" },
                  }}
                  MenuProps={{
                    PaperProps: {
                      sx: {
                        borderRadius: 2,
                        minWidth: 120,
                        bgcolor: darkMode ? '#2d3748' : '#ffffff',
                        boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
                        border: darkMode ? '1px solid #4a5568' : '1px solid #e2e8f0',
                      },
                    },
                  }}
                >
                  <MenuItem
                    value="llama3.2-vision"
                    sx={{ 
                      fontSize: 14, 
                      fontWeight: 600, 
                      py: 0.5,
                      color: darkMode ? '#e2e8f0' : '#1a202c',
                    }}
                  >
                    Llama3.2
                  </MenuItem>
                </Select>
              </FormControl>
            </Box>
          </Toolbar>
        </AppBar>

        <Box
          ref={chatAreaRef}
          sx={{
            flex: 1,
            p: 3,
            overflowY: "auto",
            backgroundImage: darkMode 
              ? 'radial-gradient(#2d3748 1px, transparent 1px)' 
              : 'radial-gradient(#e2e8f0 1px, transparent 1px)',
            backgroundSize: '20px 20px',
          }}
        >
          {isSharedView && (
            <Box sx={{
              backgroundColor: '#e53e3e',
              color: 'white',
              p: 2,
              borderRadius: 2,
              mb: 2,
              display: 'flex',
              alignItems: 'center',
              gap: 1,
            }}>
              <Typography variant="body2" fontWeight={600}>
                🔒 You are viewing a shared chat. You cannot send messages.
              </Typography>
            </Box>
          )}
          
          {welcomeScreen && !isSharedView && (
            <Box
              sx={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                height: "100%",
                textAlign: "center",
              }}
            >
              <Box sx={{
                width: 120,
                height: 120,
                borderRadius: '50%',
                backgroundColor: darkMode ? '#2d3748' : '#e2e8f0',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                mb: 3,
              }}>
                <img
                  src={darkMode ? "/BotIcon_White.png" : "/BotIcon.png"}
                  alt="Chatbot Logo"
                  style={{ width: 80, height: 80 }}
                />
              </Box>
              <Typography variant="h4" sx={{ 
                mb: 2, 
                fontWeight: 700,
                color: darkMode ? 'white' : '#1a202c',
              }}>
                Welcome to ChatBot
              </Typography>
              <Typography variant="body1" sx={{ 
                mb: 3, 
                color: darkMode ? '#a0aec0' : '#718096',
                maxWidth: '500px',
              }}>
                How can I help you today? Start by sending a message or uploading a file.
              </Typography>
              <GradientButton onClick={createNewChatSession}>
                Start New Chat
              </GradientButton>
            </Box>
          )}
          
          {!welcomeScreen && messages.length === 0 && !isSharedView && (
            <Box
              sx={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                height: "100%",
                textAlign: "center",
              }}
            >
              <Box sx={{
                width: 120,
                height: 120,
                borderRadius: '50%',
                backgroundColor: darkMode ? '#2d3748' : '#e2e8f0',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                mb: 3,
              }}>
                <img
                  src={darkMode ? "/BotIcon.png" : "/BotIcon.png"}
                  alt="Chatbot Logo"
                  style={{ width: 80, height: 80 }}
                />
              </Box>
              <Typography variant="h4" sx={{ 
                mb: 2, 
                fontWeight: 700,
                color: darkMode ? 'white' : '#1a202c',
              }}>
                Start a New Conversation
              </Typography>
              <Typography variant="body1" sx={{ 
                mb: 3, 
                color: darkMode ? '#a0aec0' : '#718096',
                maxWidth: '500px',
              }}>
                Send a message to begin the conversation. You can also upload files for analysis.
              </Typography>
            </Box>
          )}
          
          {messages.map((message) => (
            <Box
              key={message.id}
              sx={{
                display: "flex",
                flexDirection: "column",
                alignItems: message.sender === "user" ? "flex-end" : "flex-start",
                mb: 3,
              }}
            >
              <Box sx={{
                display: 'flex',
                alignItems: 'center',
                mb: 0.5,
                alignSelf: message.sender === "user" ? "flex-end" : "flex-start",
              }}>
                {message.sender === "assistant" && (
                  <Avatar
                    sx={{
                      width: 32,
                      height: 32,
                      mr: 1,
                      bgcolor: '#6e45e2',
                    }}
                  >
                    <img
                      src={darkMode ? "/BotIcon_White.png" : "/BotIcon.png"}
                      alt="Chatbot"
                      style={{ width: 20, height: 20 }}
                    />
                  </Avatar>
                )}
                <Typography variant="caption" sx={{ 
                  color: darkMode ? '#a0aec0' : '#718096',
                  fontWeight: 500,
                }}>
                  {message.sender === "user" ? "You" : "Assistant"} • {message.timestamp?.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </Typography>
              </Box>
              
              <MessageBubble sender={message.sender}>
                {message.sender === "assistant" && isTyping[message.id] ? (
                  <TypingIndicator />
                ) : (
                  renderMessageContent(message)
                )}
                
                {message.files && message.files.length > 0 && (
                  <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1, mt: 1 }}>
                    {message.files.map((file) => (
                      <FileChip
                        key={file.id}
                        icon={getIconForFileType(file.type)}
                        label={file.file.name}
                        onClick={() => handlePreviewFile(file)}
                        deleteIcon={<Close />}
                        onDelete={(e) => {
                          e.stopPropagation();
                          handleRemoveFile(file.id);
                        }}
                      />
                    ))}
                  </Box>
                )}
              </MessageBubble>
            </Box>
          ))}
          
          {currentChatId && loadingStates[currentChatId] && (
            <Box sx={{
              display: 'flex',
              alignItems: 'center',
              mb: 3,
              ml: 6,
            }}>
              <Avatar
                sx={{
                  width: 32,
                  height: 32,
                  mr: 1,
                  bgcolor: '#6e45e2',
                }}
              >
                <img
                  src={darkMode ? "/BotIcon_White.png" : "/BotIcon.png"}
                  alt="Chatbot"
                  style={{ width: 20, height: 20 }}
                />
              </Avatar>
              <Typography variant="caption" sx={{ 
                color: darkMode ? '#a0aec0' : '#718096',
                fontWeight: 500,
                mr: 1,
              }}>
                Assistant
              </Typography>
              <TypingIndicator />
            </Box>
          )}
        </Box>

        {!isSharedView && (
          <Box sx={{ 
            px: 4, 
            py: 3, 
            backgroundColor: darkMode ? '#2d3748' : '#ffffff',
            borderTop: darkMode ? '1px solid #4a5568' : '1px solid #e2e8f0',
          }}>
            <Box
              sx={{
                maxWidth: "800px",
                mx: "auto",
                width: "100%",
                borderRadius: 3,
                backgroundColor: darkMode ? '#4a5568' : '#edf2f7',
                boxShadow: '0 4px 6px rgba(0,0,0,0.05)',
              }}
            >
              {uploadedFiles.length > 0 && (
                <Box
                  sx={{
                    display: "flex",
                    flexWrap: "wrap",
                    gap: 1,
                    p: 1,
                    borderBottom: darkMode ? '1px solid #4a5568' : '1px solid #e2e8f0',
                  }}
                >
                  {uploadedFiles.map((file) => (
                    <FileChip
                      key={file.id}
                      icon={getIconForFileType(file.type)}
                      label={file.file.name}
                      onClick={() => handlePreviewFile(file)}
                      onDelete={() => handleRemoveFile(file.id)}
                      sx={{
                        backgroundColor: darkMode ? '#2d3748' : '#e2e8f0',
                        color: darkMode ? 'white' : '#1a202c',
                      }}
                    />
                  ))}
                </Box>
              )}
              
              <TextField
                placeholder="Type your message..."
                variant="outlined"
                size="small"
                fullWidth
                multiline
                maxRows={4}
                value={currentMessage}
                onChange={(e) => setCurrentMessage(e.target.value)}
                onKeyDown={handleKeyPress}
                sx={{
                  "& .MuiOutlinedInput-root": {
                    borderRadius: 3,
                    paddingRight: 0,
                    padding: 1.5,
                    alignItems: "flex-start",
                    backgroundColor: darkMode ? '#4a5568' : '#edf2f7',
                    color: darkMode ? 'white' : '#1a202c',
                  },
                  ...(uploadedFiles.length > 0 && {
                    "& .MuiOutlinedInput-root": {
                      borderTopLeftRadius: 0,
                      borderTopRightRadius: 0,
                    },
                  }),
                }}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <IconButton
                        size="small"
                        onClick={() => fileInputRef.current?.click()}
                        sx={{ color: darkMode ? '#a0aec0' : '#718096' }}
                      >
                        <AttachFile />
                      </IconButton>
                    </InputAdornment>
                  ),
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        sx={{
                          bgcolor: '#6e45e2',
                          color: "white",
                          ml: 0.5,
                          "&:hover": { bgcolor: '#5a35d1' },
                          width: 36,
                          height: 36,
                        }}
                        onClick={handleSendMessage}
                        disabled={isSending || (!currentMessage.trim() && uploadedFiles.length === 0)}
                      >
                        <Send />
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
              />
              
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                style={{ display: "none" }}
                multiple
              />
            </Box>
          </Box>
        )}
      </Box>

      <PreviewModal
        open={previewModalOpen}
        onClose={() => setPreviewModalOpen(false)}
        file={selectedFileForPreview}
      />
      
      <ShareModal
        open={shareModalOpen}
        onClose={() => setShareModalOpen(false)}
        shareLink={shareLink}
      />
    </Box>
  );
};

export default ChatApp;