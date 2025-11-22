<?php

namespace App\Http\Controllers;

use App\Models\Todo;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class TodoController extends Controller
{
    /**
     * Display a listing of the todos.
     *
     * @return Response
     */
    public function index(): Response
    {
        $todos = Todo::orderBy('created_at', 'desc')->get();

        return Inertia::render('Todos/Index', [
            'todos' => $todos
        ]);
    }

    /**
     * Store a newly created todo in storage.
     *
     * @param Request $request
     * @return \Illuminate\Http\RedirectResponse
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'title' => 'required|string|max:255',
        ]);

        Todo::create([
            'title' => $validated['title'],
            'completed' => false,
        ]);

        return back();
    }

    /**
     * Update the specified todo in storage.
     *
     * @param Request $request
     * @param Todo $todo
     * @return \Illuminate\Http\RedirectResponse
     */
    public function update(Request $request, Todo $todo)
    {
        $validated = $request->validate([
            'title' => 'sometimes|string|max:255',
            'completed' => 'sometimes|boolean',
        ]);

        $todo->update($validated);

        return back();
    }

    /**
     * Remove the specified todo from storage.
     *
     * @param Todo $todo
     * @return \Illuminate\Http\RedirectResponse
     */
    public function destroy(Todo $todo)
    {
        $todo->delete();

        return back();
    }
}
