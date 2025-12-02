class BlogApp {
  constructor() {
    this.editingId = null;
    this.init();
  }

  init() {
    this.form = document.getElementById('postForm');
    this.submitBtn = document.getElementById('submitBtn');
    this.cancelBtn = document.getElementById('cancelBtn');
    this.titleInput = document.getElementById('title');
    this.contentInput = document.getElementById('content');
    this.postsList = document.getElementById('postsList');

    this.form.addEventListener('submit', (e) => this.handleSubmit(e));
    this.cancelBtn.addEventListener('click', () => this.cancelEdit());

    this.loadPosts();
  }

  async loadPosts() {
    try {
      this.postsList.innerHTML = '<div class="loading">Loading posts...</div>';
      const response = await fetch('/api/posts');
      const posts = await response.json();
      
      if (posts.length === 0) {
        this.postsList.innerHTML = '<div class="empty-state">No posts yet. Create your first post!</div>';
        return;
      }

      this.renderPosts(posts);
    } catch (error) {
      console.error('Error loading posts:', error);
      this.postsList.innerHTML = '<div class="error">Failed to load posts. Please try again.</div>';
    }
  }

  renderPosts(posts) {
    this.postsList.innerHTML = posts.map(post => `
      <div class="post-card" data-id="${post._id}">
        <h3 class="post-title">${this.escapeHtml(post.title)}</h3>
        <p class="post-content">${this.escapeHtml(post.content)}</p>
        <div class="post-meta">
          <span>${new Date(post.createdAt).toLocaleDateString()}</span>
          <div class="post-actions">
            <button class="btn-edit" onclick="app.editPost('${post._id}')">✏️ Edit</button>
            <button class="btn-delete" onclick="app.deletePost('${post._id}')">🗑️ Delete</button>
          </div>
        </div>
      </div>
    `).join('');
  }

  async handleSubmit(e) {
    e.preventDefault();
    
    const title = this.titleInput.value.trim();
    const content = this.contentInput.value.trim();

    if (!title || !content) {
      alert('Please fill in both title and content');
      return;
    }

    try {
      let response;
      
      if (this.editingId) {
        // Update existing post
        response = await fetch(`/api/posts/${this.editingId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ title, content })
        });
      } else {
        // Create new post
        response = await fetch('/api/posts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ title, content })
        });
      }

      if (response.ok) {
        this.resetForm();
        this.loadPosts();
      } else {
        const error = await response.json();
        alert(`Error: ${error.error}`);
      }
    } catch (error) {
      console.error('Submit error:', error);
      alert('Failed to save post. Please try again.');
    }
  }

  editPost(id) {
    // Find the post to edit
    fetch(`/api/posts`)
      .then(res => res.json())
      .then(posts => {
        const post = posts.find(p => p._id === id);
        if (post) {
          this.titleInput.value = post.title;
          this.contentInput.value = post.content;
          this.editingId = id;
          
          this.submitBtn.textContent = '💾 Update Post';
          this.cancelBtn.style.display = 'block';
          this.titleInput.focus();
          
          // Scroll to form
          document.querySelector('.form-section').scrollIntoView({ behavior: 'smooth' });
          
          // Add editing class to post card
          document.querySelector(`[data-id="${id}"]`).classList.add('editing');
        }
      });
  }

  async deletePost(id) {
    if (!confirm('Are you sure you want to delete this post?')) {
      return;
    }

    try {
      const response = await fetch(`/api/posts/${id}`, { method: 'DELETE' });
      
      if (response.ok) {
        this.loadPosts();
      } else {
        const error = await response.json();
        alert(`Error: ${error.error}`);
      }
    } catch (error) {
      console.error('Delete error:', error);
      alert('Failed to delete post. Please try again.');
    }
  }

  cancelEdit() {
    this.resetForm();
  }

  resetForm() {
    this.editingId = null;
    this.titleInput.value = '';
    this.contentInput.value = '';
    this.submitBtn.textContent = '➕ Add Post';
    this.cancelBtn.style.display = 'none';
    this.titleInput.focus();
    
    // Remove editing class from all post cards
    document.querySelectorAll('.post-card').forEach(card => {
      card.classList.remove('editing');
    });
  }

  escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }
}

// Initialize app when DOM is loaded
const app = new BlogApp();
