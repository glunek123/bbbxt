import { useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Box,
  Button,
  Dialog,
  IconButton,
  TextField,
  Typography,
} from '@mui/material';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CloseIcon from '@mui/icons-material/Close';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';
import ForumIcon from '@mui/icons-material/Forum';
import GroupsIcon from '@mui/icons-material/Groups';
import RadioButtonUncheckedIcon from '@mui/icons-material/RadioButtonUnchecked';
import { useChatRoom } from '../hooks/useChatRoom';
import { useAuth } from '../auth/AuthContext';
import PageContainer from '../components/PageContainer';
import MessageBubble from '../components/MessageBubble';
import OnlineStatus from '../components/OnlineStatus';
import AppButton from '../components/AppButton';

const endReasons = [
  {
    id: 'resolved',
    label: '律师已解决问题',
    description: '本次咨询已经获得明确答复',
    icon: CheckCircleIcon,
    color: '#16a34a',
  },
  {
    id: 'still-talking',
    label: '正在沟通中',
    description: '我稍后还会继续和律师沟通',
    icon: ForumIcon,
    color: '#07529f',
  },
  {
    id: 'no-response',
    label: '联系不上/没回应',
    description: '需要平台继续帮我匹配律师',
    icon: ErrorOutlineIcon,
    color: '#d0442e',
  },
] as const;

export default function ChatPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { token } = useAuth();
  const roomId = params.get('roomId') || '';
  const role = params.get('role') || 'user';

  const {
    messages,
    peers,
    participants,
    typing,
    online,
    sendMessage,
    sendTyping,
    leave,
  } = useChatRoom(roomId, role, token || '');
  const [text, setText] = useState('');
  const [endDialogOpen, setEndDialogOpen] = useState(false);
  const [endReason, setEndReason] = useState<string>('');
  const [communityJoined, setCommunityJoined] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  const handleLeave = () => {
    setEndDialogOpen(true);
  };

  const confirmLeave = () => {
    leave();
    navigate('/');
  };

  useEffect(() => {
    const onUnload = () => leave();
    window.addEventListener('beforeunload', onUnload);
    return () => window.removeEventListener('beforeunload', onUnload);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ block: 'end' });
  }, [messages.length]);

  const submit = () => {
    const content = text.trim();
    if (!content) return;
    sendMessage(content);
    setText('');
  };

  return (
    <PageContainer className="max-w-[920px]">
      <Box
        sx={{
          width: '100%',
          height: {
            xs: 'calc(100dvh - 88px)',
            sm: 'calc(100dvh - 126px)',
            md: 'calc(100dvh - 140px)',
          },
          minHeight: { xs: 560, sm: 620 },
          maxHeight: {
            xs: 'calc(100dvh - 88px)',
            sm: 'calc(100dvh - 126px)',
            md: 'calc(100dvh - 140px)',
          },
          borderRadius: '28px',
          border: '1px solid #d9d9d2',
          backgroundColor: '#ffffff',
          p: { xs: 2.5, sm: 3 },
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        <Box className="flex items-start justify-between gap-3 flex-wrap mb-3">
          <Box className="min-w-0">
            <Typography
              component="h1"
              sx={{
                color: '#000000',
                fontSize: { xs: 28, sm: 34 },
                fontWeight: 900,
                lineHeight: 1.1,
                letterSpacing: 0,
              }}
            >
              律师交流室
            </Typography>
            <OnlineStatus
              online={online}
              typing={typing}
              peers={peers}
              participants={participants}
            />
          </Box>
          <AppButton look="dark" onClick={handleLeave} sx={{ minHeight: 54 }}>
            结束交流
          </AppButton>
        </Box>

        <Box
          className="flex-1 min-h-0 overflow-y-auto"
          sx={{
            backgroundColor: '#f7f8f5',
            borderRadius: '20px',
            p: 2,
            mb: 2,
            overflowY: 'auto',
            overscrollBehavior: 'contain',
            scrollbarGutter: 'stable',
          }}
        >
          {messages.map((m) => (
            <MessageBubble key={m.id} message={m} />
          ))}
          <div ref={messagesEndRef} />
        </Box>

        <Box className="flex gap-3 items-center">
          <TextField
            fullWidth
            size="small"
            placeholder="输入消息…"
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              sendTyping(e.target.value.length > 0);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter') submit();
            }}
            sx={{
              '& .MuiOutlinedInput-root': {
                borderRadius: '16px',
                backgroundColor: '#ffffff',
              },
            }}
          />
          <AppButton
            withArrow
            onClick={submit}
            sx={{ minHeight: 54, color: '#07529f' }}
          >
            发送
          </AppButton>
        </Box>
      </Box>

      <Dialog
        open={endDialogOpen}
        onClose={() => setEndDialogOpen(false)}
        fullWidth
        maxWidth="xs"
        PaperProps={{
          sx: {
            borderRadius: { xs: '24px', sm: '28px' },
            backgroundColor: '#f7f8f5',
            border: '1px solid #d9d9d2',
            boxShadow: '0 24px 60px rgba(7,82,159,0.22)',
            overflow: 'hidden',
          },
        }}
      >
        <Box
          sx={{
            position: 'relative',
            px: { xs: 2.5, sm: 3 },
            pt: { xs: 3, sm: 3.4 },
            pb: { xs: 2.5, sm: 3 },
          }}
        >
          <IconButton
            aria-label="关闭"
            onClick={() => setEndDialogOpen(false)}
            sx={{
              position: 'absolute',
              right: 12,
              top: 12,
              color: '#676861',
            }}
          >
            <CloseIcon />
          </IconButton>

          <Typography
            component="h2"
            sx={{
              color: '#111111',
              fontSize: { xs: 24, sm: 28 },
              fontWeight: 900,
              lineHeight: 1.15,
              letterSpacing: 0,
              pr: 4,
              mb: 1,
            }}
          >
            本次咨询满意吗？
          </Typography>
          <Typography
            sx={{
              color: '#676861',
              fontSize: { xs: 15, sm: 16 },
              fontWeight: 700,
              lineHeight: 1.45,
              letterSpacing: 0,
              mb: 2.2,
            }}
          >
            选择当前沟通状态，百小通将为您安排后续服务。
          </Typography>

          <Box sx={{ display: 'grid', gap: 1.2, mb: 2 }}>
            {endReasons.map((reason) => {
              const selected = endReason === reason.id;
              const ReasonIcon = reason.icon;
              return (
                <Box
                  key={reason.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => setEndReason(reason.id)}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' || event.key === ' ') {
                      event.preventDefault();
                      setEndReason(reason.id);
                    }
                  }}
                  sx={{
                    display: 'grid',
                    gridTemplateColumns: '28px minmax(0, 1fr) 24px',
                    alignItems: 'center',
                    gap: 1.2,
                    borderRadius: '16px',
                    border: selected
                      ? `2px solid ${reason.color}`
                      : '1px solid #deded8',
                    backgroundColor: selected ? '#ffffff' : '#ffffff',
                    px: 1.5,
                    py: 1.25,
                    cursor: 'pointer',
                    boxShadow: selected
                      ? '0 10px 22px rgba(7,82,159,0.12)'
                      : 'none',
                    transition: 'border-color 160ms ease, box-shadow 160ms ease',
                  }}
                >
                  <ReasonIcon sx={{ color: reason.color, fontSize: 24 }} />
                  <Box sx={{ minWidth: 0 }}>
                    <Typography
                      sx={{
                        color: '#111111',
                        fontSize: { xs: 16, sm: 17 },
                        fontWeight: 900,
                        lineHeight: 1.2,
                        letterSpacing: 0,
                      }}
                    >
                      {reason.label}
                    </Typography>
                    <Typography
                      sx={{
                        color: '#676861',
                        fontSize: 13,
                        fontWeight: 700,
                        lineHeight: 1.3,
                        letterSpacing: 0,
                        mt: 0.35,
                      }}
                    >
                      {reason.description}
                    </Typography>
                  </Box>
                  {selected ? (
                    <CheckCircleIcon sx={{ color: reason.color, fontSize: 22 }} />
                  ) : (
                    <RadioButtonUncheckedIcon
                      sx={{ color: '#aeb3ac', fontSize: 22 }}
                    />
                  )}
                </Box>
              );
            })}
          </Box>

          {endReason && (
            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: '28px minmax(0, 1fr)',
                gap: 1,
                alignItems: 'flex-start',
                borderRadius: '16px',
                backgroundColor: '#eef6ff',
                border: '1px solid rgba(7,82,159,0.18)',
                px: 1.5,
                py: 1.35,
                mb: 2,
              }}
            >
              <GroupsIcon sx={{ color: '#07529f', fontSize: 24, mt: 0.1 }} />
              <Box sx={{ minWidth: 0 }}>
                <Typography
                  sx={{
                    color: '#30302f',
                    fontSize: { xs: 14, sm: 15 },
                    fontWeight: 800,
                    lineHeight: 1.45,
                    letterSpacing: 0,
                  }}
                >
                  加入百小通律师社群，23 位在线律师可继续为您答疑，后续问题也能获得服务跟进。
                </Typography>
                <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 1.15 }}>
                  <Button
                    size="small"
                    variant="contained"
                    disableElevation
                    onClick={() => setCommunityJoined(true)}
                    disabled={communityJoined}
                    sx={{
                      minHeight: 34,
                      borderRadius: '999px',
                      px: 1.8,
                      color: '#ffffff',
                      backgroundColor: '#07529f',
                      fontSize: 14,
                      fontWeight: 900,
                      letterSpacing: 0,
                      textTransform: 'none',
                      boxShadow: '0 8px 16px rgba(7,82,159,0.22)',
                      '&:hover': {
                        backgroundColor: '#064783',
                        boxShadow: '0 10px 18px rgba(7,82,159,0.24)',
                      },
                      '&.Mui-disabled': {
                        color: '#07529f',
                        backgroundColor: '#d9ebff',
                        boxShadow: 'none',
                      },
                    }}
                  >
                    {communityJoined ? '已申请加入' : '加入社区'}
                  </Button>
                </Box>
              </Box>
            </Box>
          )}

          <Box sx={{ display: 'flex', gap: 1.2, justifyContent: 'flex-end' }}>
            <AppButton
              look="plain"
              onClick={() => setEndDialogOpen(false)}
              sx={{ minHeight: 48, fontSize: 16, px: 2 }}
            >
              继续交流
            </AppButton>
            <AppButton
              look="dark"
              onClick={confirmLeave}
              disabled={!endReason}
              sx={{ minHeight: 48, fontSize: 16, px: 2.4 }}
            >
              确认结束
            </AppButton>
          </Box>
        </Box>
      </Dialog>
    </PageContainer>
  );
}
