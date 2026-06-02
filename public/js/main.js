document.addEventListener('DOMContentLoaded', function () {
  initLikeButtons()
  initCommentForm()
  initDeleteButtons()
  initReplyButtons()
  initProfileForm()
})

function initLikeButtons() {
  document.querySelectorAll('.btn-like').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var targetId = this.dataset.targetId
      var targetType = this.dataset.targetType
      if (!targetId || !targetType) return

      fetch('/api/like', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ targetId: targetId, targetType: targetType }),
      })
        .then(function (res) {
          return res.json()
        })
        .then(function (data) {
          if (data.success) {
            var icon = btn.querySelector('.like-icon')
            var count = btn.querySelector('.like-count')
            if (data.liked) {
              btn.classList.add('liked')
              icon.textContent = '\u2764\uFE0F'
            } else {
              btn.classList.remove('liked')
              icon.textContent = '\u{1F90D}'
            }
            count.textContent = data.count
          }
        })
        .catch(function (err) {
          console.error('Like failed:', err)
        })
    })
  })
}

function initCommentForm() {
  var form = document.getElementById('commentForm')
  if (!form) return

  form.addEventListener('submit', function (e) {
    e.preventDefault()
    var content = form.querySelector('textarea[name="content"]').value.trim()
    var postId = form.querySelector('input[name="postId"]').value

    if (!content) return

    fetch('/comments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content: content, postId: postId }),
    })
      .then(function (res) {
        return res.json()
      })
      .then(function (data) {
        if (data.success) {
          window.location.reload()
        } else {
          alert(data.error || '评论失败')
        }
      })
      .catch(function (err) {
        console.error('Comment failed:', err)
        alert('评论失败，请重试')
      })
  })
}

function initDeleteButtons() {
  document.querySelectorAll('.btn-delete-post').forEach(function (btn) {
    btn.addEventListener('click', function () {
      if (!confirm('确定要删除这篇帖子吗？')) return
      var postId = this.dataset.postId

      fetch('/posts/' + postId + '/delete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      })
        .then(function (res) {
          return res.json()
        })
        .then(function (data) {
          if (data.success) {
            window.location.href = '/posts'
          } else {
            alert(data.error || '删除失败')
          }
        })
        .catch(function (err) {
          console.error('Delete failed:', err)
          alert('删除失败，请重试')
        })
    })
  })

  document.querySelectorAll('.btn-delete-comment').forEach(function (btn) {
    btn.addEventListener('click', function () {
      if (!confirm('确定要删除这条评论吗？')) return
      var commentId = this.dataset.commentId

      fetch('/comments/' + commentId + '/delete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      })
        .then(function (res) {
          return res.json()
        })
        .then(function (data) {
          if (data.success) {
            window.location.reload()
          } else {
            alert(data.error || '删除失败')
          }
        })
        .catch(function (err) {
          console.error('Delete comment failed:', err)
          alert('删除失败，请重试')
        })
    })
  })
}

function initReplyButtons() {
  document.querySelectorAll('.btn-reply').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var parentId = this.dataset.parentId
      var postId = this.dataset.postId
      var existing = this.parentElement.querySelector('.reply-form')
      if (existing) {
        existing.remove()
        return
      }

      var form = document.createElement('div')
      form.className = 'reply-form'
      form.innerHTML =
        '<textarea rows="2" placeholder="回复..." required></textarea>' +
        '<button class="btn btn-sm btn-primary btn-submit-reply">回复</button>'

      this.parentElement.appendChild(form)

      form
        .querySelector('.btn-submit-reply')
        .addEventListener('click', function () {
          var content = form.querySelector('textarea').value.trim()
          if (!content) return

          fetch('/comments', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              content: content,
              postId: postId,
              parentId: parentId,
            }),
          })
            .then(function (res) {
              return res.json()
            })
            .then(function (data) {
              if (data.success) {
                window.location.reload()
              } else {
                alert(data.error || '回复失败')
              }
            })
            .catch(function (err) {
              console.error('Reply failed:', err)
              alert('回复失败，请重试')
            })
        })
    })
  })
}

function initProfileForm() {
  var form = document.getElementById('profileForm')
  if (!form) return

  form.addEventListener('submit', function (e) {
    e.preventDefault()
    var email = form.querySelector('input[name="email"]').value
    var bio = form.querySelector('textarea[name="bio"]').value

    fetch('/users/profile', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: email, bio: bio }),
    })
      .then(function (res) {
        return res.json()
      })
      .then(function (data) {
        if (data.success) {
          window.location.reload()
        } else {
          alert(data.error || '更新失败')
        }
      })
      .catch(function (err) {
        console.error('Update profile failed:', err)
        alert('更新失败，请重试')
      })
  })
}
