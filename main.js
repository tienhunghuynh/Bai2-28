
const API_URL = "http://localhost:3000";

// ==========================================
// [YÊU CẦU 3] HÀM TẠO ID TỰ TĂNG (LƯU DẠNG CHUỖI)
// ==========================================
function generateNewId(listData) {
    // Nếu danh sách rỗng, bắt đầu từ "1"
    if (listData.length === 0) return "1";
    
    // 1. Chuyển toàn bộ ID từ chuỗi sang số
    const ids = listData.map(item => parseInt(item.id));
    
    // 2. Tìm số lớn nhất (MaxId)
    const maxId = Math.max(...ids);
    
    // 3. Cộng thêm 1 và chuyển về dạng chuỗi (String) 
    return (maxId + 1).toString();
}

// ==========================================
// VIEW RENDER 
// ==========================================
async function loadData() {
    try {
        const [resPosts, resComments] = await Promise.all([
            fetch(`${API_URL}/posts`),
            fetch(`${API_URL}/comments`)
        ]);
        
        const posts = await resPosts.json();
        const comments = await resComments.json();

        render(posts, comments);
    } catch (error) {
        console.error("Lỗi:", error);
    }
}

function render(posts, comments) {
    const container = document.getElementById('app');
    container.innerHTML = '';

    posts.forEach(post => {
        // [YÊU CẦU 5 - READ] Lọc comment của bài viết này
        const postComments = comments.filter(c => c.postId === post.id);

        // [YÊU CẦU 2] Kiểm tra xóa mềm để thêm class gạch ngang
        const deletedClass = post.isDeleted ? 'post-deleted' : '';
        
        
        const btnStatus = post.isDeleted ? 'disabled' : '';

        
        const commentsHTML = postComments.map(c => `
            <div class="comment-item">
                <span>💬 ${c.text}</span>
                <div>
                    <button class="btn-edit" onclick="editComment('${c.id}', '${c.text}')">Sửa</button>
                    <button class="btn-hard-del" onclick="deleteComment('${c.id}')">Xóa</button>
                </div>
            </div>
        `).join('');

        
        const html = `
            <div class="post-card ${deletedClass}">
                <h3>
                    ${post.title} 
                    ${post.isDeleted ? '<span style="color:red; font-size:12px;">(Đã xóa)</span>' : ''}
                </h3>
                <p>ID: ${post.id}</p>
                
                <div style="margin-bottom: 10px;">
                    <button class="btn-soft-del" onclick="softDeletePost('${post.id}')" ${btnStatus}>
                        🗑 Xóa mềm Post
                    </button>
                </div>

                <div class="comment-section">
                    <h4>Bình luận (${postComments.length})</h4>
                    ${commentsHTML}
                    
                    <div style="margin-top: 10px;">
                        <input type="text" id="input-comment-${post.id}" placeholder="Viết bình luận...">
                        <button onclick="addComment('${post.id}')">Gửi</button>
                    </div>
                </div>
            </div>
        `;
        container.innerHTML += html;
    });
}

// ==========================================
// LOGIC POSTS
// ==========================================

async function handleCreatePost() {
    const titleInput = document.getElementById('newPostTitle');
    const title = titleInput.value.trim();
    if (!title) return alert("Vui lòng nhập tiêu đề!");

    // [YÊU CẦU 3 & 4] Lấy danh sách để tính ID tự tăng, người dùng không cần nhập ID
    const res = await fetch(`${API_URL}/posts`);
    const currentPosts = await res.json();
    const newId = generateNewId(currentPosts);

    const newPost = {
        id: newId, 
        title: title,
        views: 0,
        isDeleted: false 
    };

    await fetch(`${API_URL}/posts`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newPost)
    });

    titleInput.value = '';
    loadData();
}

// [YÊU CẦU 1] CHỨC NĂNG XÓA MỀM
async function softDeletePost(id) {
    if(!confirm("Bạn muốn xóa mềm bài này?")) return;
    
    // Dùng PATCH để cập nhật isDeleted thành true
    await fetch(`${API_URL}/posts/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isDeleted: true })
    });
    loadData();
}


//  [5] CRUD COMMENTS TOÀN TẬP
// ==========================================

// 1. CREATE Comment
async function addComment(postId) {
    const input = document.getElementById(`input-comment-${postId}`);
    const text = input.value.trim();
    if(!text) return alert("Nhập nội dung!");

    const res = await fetch(`${API_URL}/comments`);
    const list = await res.json();
    const newId = generateNewId(list); // ID tự tăng cho comment luôn

    await fetch(`${API_URL}/comments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: newId, text: text, postId: postId })
    });
    loadData();
}

// 2. UPDATE Comment
async function editComment(id, oldText) {
    const newText = prompt("Sửa bình luận:", oldText);
    if(newText === null || newText.trim() === "") return;

    await fetch(`${API_URL}/comments/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: newText })
    });
    loadData();
}

// 3. DELETE Comment 
async function deleteComment(id) {
    if(!confirm("Xóa vĩnh viễn bình luận này?")) return;
    await fetch(`${API_URL}/comments/${id}`, { method: 'DELETE' });
    loadData();
}


loadData();