import React, { useState } from 'react';
import { useForm, router } from '@inertiajs/react';
import {
    Container,
    Typography,
    TextField,
    Button,
    List,
    ListItem,
    ListItemText,
    Checkbox,
    IconButton,
    Paper,
    Box,
    Alert,
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';

export default function Index({ todos, errors }) {
    const { data, setData, post, processing, reset } = useForm({
        title: '',
    });

    // 新しいToDoを作成
    const handleSubmit = (e) => {
        e.preventDefault();
        console.log('Form submitted:', data);
        post('/todos', {
            preserveScroll: true,
            onSuccess: () => {
                console.log('Todo created successfully');
                reset('title');
            },
            onError: (errors) => {
                console.error('Error creating todo:', errors);
            },
        });
    };

    // ToDoの完了状態をトグル
    const handleToggleComplete = (todo) => {
        router.put(
            `/todos/${todo.id}`,
            {
                completed: !todo.completed,
            },
            {
                preserveScroll: true,
            }
        );
    };

    // ToDoを削除
    const handleDelete = (todoId) => {
        if (confirm('このToDoを削除しますか?')) {
            router.delete(`/todos/${todoId}`, {
                preserveScroll: true,
            });
        }
    };

    return (
        <Container maxWidth="md" sx={{ mt: 4, mb: 4 }}>
            <Typography variant="h3" component="h1" gutterBottom align="center">
                ToDo アプリ
            </Typography>

            {/* ToDoの作成フォーム */}
            <Paper elevation={3} sx={{ p: 3, mb: 4 }}>
                <form onSubmit={handleSubmit}>
                    <Box sx={{ display: 'flex', gap: 2 }}>
                        <TextField
                            fullWidth
                            label="新しいToDoを入力"
                            variant="outlined"
                            value={data.title}
                            onChange={(e) => setData('title', e.target.value)}
                            error={!!errors.title}
                            helperText={errors.title}
                            disabled={processing}
                        />
                        <Button
                            type="submit"
                            variant="contained"
                            color="primary"
                            disabled={processing || !data.title.trim()}
                            sx={{ minWidth: '120px' }}
                        >
                            追加
                        </Button>
                    </Box>
                </form>
            </Paper>

            {/* ToDoリスト */}
            <Paper elevation={3}>
                {todos.length === 0 ? (
                    <Box sx={{ p: 4, textAlign: 'center' }}>
                        <Typography variant="body1" color="text.secondary">
                            ToDoがありません。上のフォームから追加してください。
                        </Typography>
                    </Box>
                ) : (
                    <List>
                        {todos.map((todo, index) => (
                            <ListItem
                                key={todo.id}
                                divider={index !== todos.length - 1}
                                secondaryAction={
                                    <IconButton
                                        edge="end"
                                        aria-label="delete"
                                        onClick={() => handleDelete(todo.id)}
                                        color="error"
                                    >
                                        <DeleteIcon />
                                    </IconButton>
                                }
                                sx={{
                                    bgcolor: todo.completed
                                        ? 'action.hover'
                                        : 'background.paper',
                                }}
                            >
                                <Checkbox
                                    edge="start"
                                    checked={todo.completed}
                                    onChange={() => handleToggleComplete(todo)}
                                    tabIndex={-1}
                                    disableRipple
                                />
                                <ListItemText
                                    primary={todo.title}
                                    primaryTypographyProps={{
                                        style: {
                                            textDecoration: todo.completed
                                                ? 'line-through'
                                                : 'none',
                                            color: todo.completed
                                                ? 'text.secondary'
                                                : 'text.primary',
                                        },
                                    }}
                                />
                            </ListItem>
                        ))}
                    </List>
                )}
            </Paper>

            {/* 統計情報 */}
            <Box sx={{ mt: 3, display: 'flex', justifyContent: 'space-between' }}>
                <Typography variant="body2" color="text.secondary">
                    全体: {todos.length} 件
                </Typography>
                <Typography variant="body2" color="text.secondary">
                    完了: {todos.filter((t) => t.completed).length} 件
                </Typography>
                <Typography variant="body2" color="text.secondary">
                    未完了: {todos.filter((t) => !t.completed).length} 件
                </Typography>
            </Box>
        </Container>
    );
}
