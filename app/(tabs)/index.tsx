import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList } from 'react-native';
// 6.2 Target Structure Imports — Climb out of app/(tabs) to root components folder
import TaskForm from '../../components/TaskForm';
import TaskItem from '../../components/TaskItem';
// Import your configured cloud connection client
import { supabase } from '../../lib/supabase'; // Adjusted relative path to climb out of (tabs)

export default function HomeScreen() {
  const [task, setTask] = useState('');
  const [tasks, setTasks] = useState<any[]>([]);

  // 5.2 READ — Load Tasks from Cloud Database
  async function loadTasks() {
    const { data, error } = await supabase
      .from('tasks')
      .select('*')
      .order('created_at', { ascending: false }); // Newest tasks display first

    if (error) {
      console.log('Error loading tasks:', error.message);
      return;
    }
    setTasks(data || []);
  }

  // Hook to fetch data automatically when the screen mounts
  useEffect(() => {
    loadTasks();
  }, []);

  // 5.3 CREATE — Insert New Task Row
  async function addTask() {
    if (task.trim() === '') return;

    const { error } = await supabase
      .from('tasks')
      .insert([{ title: task, completed: false }]);

    if (error) {
      console.log('Error adding task:', error.message);
      return;
    }
    setTask(''); // Clean input row
    loadTasks(); // Pull latest server data to synchronize UI
  }

  // 6.5 Wrapper function for forward-looking UI action configurations
  function handleAddTask() {
    addTask();
  }

  // 5.4 UPDATE — Toggle Completion Column
  async function toggleTask(item: any) {
    const { error } = await supabase
      .from('tasks')
      .update({ completed: !item.completed })
      .eq('id', item.id); // Scope explicitly to this row match only

    if (error) {
      console.log('Error updating task:', error.message);
      return;
    }
    loadTasks(); // Synchronize local interface with cloud changes
  }

  // 5.5 DELETE — Purge Row from Database
  async function deleteTask(id: any) {
    const { error } = await supabase
      .from('tasks')
      .delete()
      .eq('id', id);

    if (error) {
      console.log('Error deleting task:', error.message);
      return;
    }
    loadTasks(); // Synchronize UI array state
  }

  return (
    <View style={styles.container}>
      {/* Header Visual Region */}
      <View style={headerStyles.header}>
        <Text style={headerStyles.title}>TaskFlow</Text>
      </View>

      {/* 6.4 Extracted Presentational Form Row */}
      <TaskForm task={task} setTask={setTask} onAdd={handleAddTask} />

      {/* 5.6 PERFORMANCE OPTIMIZATION — Native Recycler FlatList */}
      <FlatList
        data={tasks}
        keyExtractor={(item) => item.id.toString()}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          /* 6.3 Extracted Presentational Task Row Component */
          <TaskItem 
            item={item} 
            onToggle={toggleTask} 
            onDelete={deleteTask} 
          />
        )}
      />
    </View>
  );
}

const headerStyles = StyleSheet.create({
  header: {
    paddingTop: 60,
    paddingBottom: 16,
    marginBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1F2A44',
  },
});

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 20,
    backgroundColor: '#fff',
  },
});