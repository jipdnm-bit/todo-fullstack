<template>
  <div class="container mt-5" style="max-width: 600px;">
    <div class="card shadow border-0">
      <div class="card-header bg-primary text-white text-center py-3">
        <h2 class="card-title mb-0"><i class="bi bi-pin-angle-fill"></i> รายการที่ต้องทำ</h2>
      </div>

      <div class="card-body p-4">
        <form @submit.prevent="addTodo" class="input-group mb-4">
          <input 
            v-model="newTodo" 
            type="text" 
            class="form-control form-control-lg border-2" 
            placeholder="เพิ่มรายการที่ต้องทำ..." 
            required
          >
          <button class="btn btn-success btn-lg shadow-sm" type="submit">เพิ่ม</button>
        </form>

        <ul class="list-group">
          <li 
            v-for="todo in todos" 
            :key="todo.id" 
            class="list-group-item d-flex justify-content-between align-items-center py-3 border-0 border-bottom"
          >
            <div class="d-flex align-items-center">
              <input 
                class="form-check-input me-3" 
                type="checkbox" 
                :checked="todo.completed"
                @change="toggleStatus(todo)"
                style="transform: scale(1.2);"
                
              >
              <span 
                :class="{ 'text-decoration-line-through text-muted fw-light': todo.completed }" 
                class="fs-5"
              >
                {{ todo.title }}
              </span>
            </div>
            
            <button @click="deleteTodo(todo.id)" class="btn btn-outline-danger btn-sm rounded-pill shadow-sm"><i class="bi bi-trash-fill"></i></button>
          </li>
        </ul>
        
        <div v-if="todos.length === 0" class="text-center text-muted mt-4">
          <p class="fs-5">ยังไม่มีรายการที่ต้องทำ</p>
          <p>ลองเพิ่มรายการใหม่ด้านบนดูนะครับ</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import axios from 'axios';

// โครงสร้างข้อมูล Todo
interface Todo {
  id: number;
  title: string;
  completed: boolean;
}

// ตัวแปรเก็บข้อมูล
const todos = ref<Todo[]>([]);
const newTodo = ref('');

// URL ของ Backend API ที่เราทำไว้
const API_URL = 'http://192.168.1.145:3000/todos';

// 1. ดึงข้อมูลทั้งหมดมาแสดง
const fetchTodos = async () => {
  try {
    const response = await axios.get(API_URL);
    // แปลง 1/0 จาก MySQL ให้เป็น true/false
    todos.value = response.data.map((item: any) => ({
      ...item,
      completed: item.completed === 1
    }));
  } catch (error) {
    console.error('ดึงข้อมูลพลาด:', error);
  }
};

// 2. เพิ่มรายการใหม่
const addTodo = async () => {
  if (!newTodo.value.trim()) return;
  try {
    await axios.post(API_URL, { title: newTodo.value });
    newTodo.value = ''; // เคลียร์ช่องพิมพ์
    fetchTodos(); // ดึงข้อมูลใหม่มาอัปเดตหน้าจอ
  } catch (error) {
    console.error('เพิ่มข้อมูลพลาด:', error);
  }
};

// 3. อัปเดตสถานะ (เสร็จ/ไม่เสร็จ)
const toggleStatus = async (todo: Todo) => {
  try {
    await axios.put(`${API_URL}/${todo.id}`, { 
      completed: !todo.completed 
    });
    fetchTodos(); // รีเฟรชหน้าจอ
  } catch (error) {
    console.error('อัปเดตพลาด:', error);
  }
};

// 4. ลบรายการ
const deleteTodo = async (id: number) => {
  try {
    await axios.delete(`${API_URL}/${id}`);
    fetchTodos(); // รีเฟรชหน้าจอ
  } catch (error) {
    console.error('ลบข้อมูลพลาด:', error);
  }
};

// ดึงข้อมูลทันทีที่เปิดหน้าเว็บ
onMounted(() => {
  fetchTodos();
});
</script>

<style>
/* แต่งสีพื้นหลังเว็บให้ดูสบายตาขึ้น */
body {
  background-color: #dee9f3;
}
/* ปรับสไตล์ checkbox นิดหน่อย */
.form-check-input:checked {
  background-color: #198754; /* สีเขียว success */
  border-color: #3bde36;
  /* เพิ่มใน <style> ของไฟล์ App.vue */

.form-check-input {
  /* ทำให้ขอบหนาขึ้นเล็กน้อยและใช้สีที่เข้มขึ้น  */
  border-width: 10px;
  border-color: #131414 !important; /* !important เพื่อให้แน่ใจว่าทับค่าเดิมได้ */
}

/* คุณสามารถเปลี่ยนสีตอนที่เอาเมาส์ไปชี้ (hover) ให้ชัดขึ้นได้ด้วย */
.form-check-input:hover {
  border-color: #38383b !important;
}

/* เมื่อติ๊กแล้ว ให้ใช้สีหลัก (primary color) เดิมของบูตสแตรป */
.form-check-input:checked {
  background-color: #0d6efd !important;
  border-color: #0d6efd !important;
}
}
</style>