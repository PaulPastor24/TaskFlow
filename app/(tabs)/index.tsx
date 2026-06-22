import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, FlatList } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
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

      {/* Input Action Form Row */}
      <View style={styles.inputRow}>
        <TextInput
          style={styles.input}
          placeholder="Enter Task"
          placeholderTextColor="#A0AEC0"
          value={task}
          onChangeText={setTask}
        />
        <TouchableOpacity style={styles.addButton} onPress={addTask}>
          <MaterialIcons name="add" size={22} color="#fff" />
        </TouchableOpacity>
      </View>

      {/* 5.6 PERFORMANCE OPTIMIZATION — Native Recycler FlatList */}
      <FlatList
        data={tasks}
        keyExtractor={(item) => item.id.toString()}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <TouchableOpacity
            onPress={() => toggleTask(item)}
            onLongPress={() => deleteTask(item.id)}
            delayLongPress={500} // Requires holding down for half a second to trigger delete
          >
            <View style={styles.taskRow}>
              <MaterialIcons
                name={item.completed ? 'check-box' : 'check-box-outline-blank'}
                size={20}
                color={item.completed ? '#2E5BBA' : '#5A6472'}
              />
              <Text style={[
                styles.taskText,
                item.completed && styles.taskTextCompleted
              ]}>
                {item.title}
              </Text>
            </View>
          </TouchableOpacity>
        )} // Correct closure sequence for the renderItem configuration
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
  inputRow: {
    flexDirection: 'row',
    marginBottom: 20,
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    padding: 10,
    marginRight: 10,
    fontSize: 16,
  },
  addButton: {
    backgroundColor: '#2E5BBA',
    borderRadius: 8,
    paddingHorizontal: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  taskRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  taskText: {
    fontSize: 16,
    color: '#2D3748',
  },
  taskTextCompleted: {
    textDecorationLine: 'line-through',
    color: '#A0AEC0',
  },
});