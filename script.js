// Database (LocalStorage simulation)
let database = {
    sinhvien: [
        { ma: 'SV001', ten: 'Nguyễn Văn A', khoa: 'K001' },
        { ma: 'SV002', ten: 'Trần Thị B', khoa: 'K002' },
        { ma: 'SV003', ten: 'Lê Văn C', khoa: 'K001' }
    ],
    sach: [
        { ma: 'S001', ten: 'Lập trình Java', tacgia: 'TG001', nxb: 'NXB001' },
        { ma: 'S002', ten: 'Cơ sở dữ liệu', tacgia: 'TG002', nxb: 'NXB002' },
        { ma: 'S003', ten: 'Kinh tế vi mô', tacgia: 'TG003', nxb: 'NXB003' },
        { ma: 'S004', ten: 'Mạng máy tính', tacgia: 'TG004', nxb: 'NXB001' }
    ],
    phieumuon: [
        { ma: 'M001', sinhvien: 'SV001', ngaymuon: '2024-11-01', sach: ['S001', 'S002'] },
        { ma: 'M002', sinhvien: 'SV002', ngaymuon: '2024-11-02', sach: ['S003'] },
        { ma: 'M003', sinhvien: 'SV001', ngaymuon: '2024-11-03', sach: ['S004'] }
    ],
    khoa: [
        { ma: 'K001', ten: 'CNTT' },
        { ma: 'K002', ten: 'Kinh tế' },
        { ma: 'K003', ten: 'Luật' }
    ],
    tacgia: [
        { ma: 'TG001', ten: 'Trần B' },
        { ma: 'TG002', ten: 'Lê C' },
        { ma: 'TG003', ten: 'Phạm D' },
        { ma: 'TG004', ten: 'Võ E' }
    ],
    nxb: [
        { ma: 'NXB001', ten: 'Kim Đồng' },
        { ma: 'NXB002', ten: 'Giáo Dục' },
        { ma: 'NXB003', ten: 'Thống Kê' }
    ]
};

// Load from localStorage if exists
function loadDatabase() {
    const stored = localStorage.getItem('library_db');
    if (stored) {
        database = JSON.parse(stored);
    }
}

// Save to localStorage
function saveDatabase() {
    localStorage.setItem('library_db', JSON.stringify(database));
}

// Initialize
document.addEventListener('DOMContentLoaded', function() {
    loadDatabase();
    renderAllTables();
    populateSelects();
    setupFormHandlers();
});

// Tab Navigation
function showTab(tabName) {
    // Hide all tabs
    document.querySelectorAll('.tab-content').forEach(tab => {
        tab.classList.remove('active');
    });
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });

    // Show selected tab
    document.getElementById(tabName).classList.add('active');
    event.target.classList.add('active');
}

// CRUD Tab Navigation
function showCrudTab(tabName) {
    // Hide all CRUD tabs
    document.querySelectorAll('.crud-content').forEach(tab => {
        tab.classList.remove('active');
    });
    document.querySelectorAll('.crud-tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });

    // Show selected tab
    document.getElementById(tabName + '-crud').classList.add('active');
    event.target.classList.add('active');
}

// Render Tables
function renderAllTables() {
    renderSinhVienTable();
    renderSachTable();
    renderPhieuMuonTable();
    renderNormalizationTables();
}

function renderSinhVienTable() {
    const tbody = document.getElementById('sinhvien-tbody');
    tbody.innerHTML = '';
    
    database.sinhvien.forEach((sv, index) => {
        const khoa = database.khoa.find(k => k.ma === sv.khoa);
        const row = `
            <tr>
                <td>${sv.ma}</td>
                <td>${sv.ten}</td>
                <td>${khoa ? khoa.ten : sv.khoa}</td>
                <td class="actions">
                    <button class="btn-edit" onclick="editSinhVien(${index})">✏️ Sửa</button>
                    <button class="btn-delete" onclick="deleteSinhVien(${index})">🗑️ Xóa</button>
                </td>
            </tr>
        `;
        tbody.innerHTML += row;
    });
}

function renderSachTable() {
    const tbody = document.getElementById('sach-tbody');
    tbody.innerHTML = '';
    
    database.sach.forEach((sach, index) => {
        const tacgia = database.tacgia.find(tg => tg.ma === sach.tacgia);
        const nxb = database.nxb.find(n => n.ma === sach.nxb);
        const row = `
            <tr>
                <td>${sach.ma}</td>
                <td>${sach.ten}</td>
                <td>${tacgia ? tacgia.ten : sach.tacgia}</td>
                <td>${nxb ? nxb.ten : sach.nxb}</td>
                <td class="actions">
                    <button class="btn-edit" onclick="editSach(${index})">✏️ Sửa</button>
                    <button class="btn-delete" onclick="deleteSach(${index})">🗑️ Xóa</button>
                </td>
            </tr>
        `;
        tbody.innerHTML += row;
    });
}

function renderPhieuMuonTable() {
    const tbody = document.getElementById('phieumuon-tbody');
    tbody.innerHTML = '';
    
    database.phieumuon.forEach((pm, index) => {
        const sv = database.sinhvien.find(s => s.ma === pm.sinhvien);
        const sachList = pm.sach.map(maSach => {
            const sach = database.sach.find(s => s.ma === maSach);
            return sach ? sach.ten : maSach;
        }).join(', ');
        
        const row = `
            <tr>
                <td>${pm.ma}</td>
                <td>${sv ? sv.ten : pm.sinhvien}</td>
                <td>${pm.ngaymuon}</td>
                <td>${sachList}</td>
                <td class="actions">
                    <button class="btn-edit" onclick="editPhieuMuon(${index})">✏️ Sửa</button>
                    <button class="btn-delete" onclick="deletePhieuMuon(${index})">🗑️ Xóa</button>
                </td>
            </tr>
        `;
        tbody.innerHTML += row;
    });
}

// Populate Selects
function populateSelects() {
    // Populate SinhVien select for PhieuMuon
    const pmSinhvienSelect = document.getElementById('pm-sinhvien');
    pmSinhvienSelect.innerHTML = '';
    database.sinhvien.forEach(sv => {
        const option = document.createElement('option');
        option.value = sv.ma;
        option.textContent = `${sv.ma} - ${sv.ten}`;
        pmSinhvienSelect.appendChild(option);
    });

    // Populate Sach select for PhieuMuon
    const pmSachSelect = document.getElementById('pm-sach');
    pmSachSelect.innerHTML = '';
    database.sach.forEach(sach => {
        const option = document.createElement('option');
        option.value = sach.ma;
        option.textContent = `${sach.ma} - ${sach.ten}`;
        pmSachSelect.appendChild(option);
    });
}

// Form Handlers
function setupFormHandlers() {
    // SinhVien Form
    document.getElementById('sinhvien-form').addEventListener('submit', function(e) {
        e.preventDefault();
        const editId = document.getElementById('sv-edit-id').value;
        const sinhvien = {
            ma: document.getElementById('sv-ma').value,
            ten: document.getElementById('sv-ten').value,
            khoa: document.getElementById('sv-khoa').value
        };

        if (editId !== '') {
            // Edit
            database.sinhvien[editId] = sinhvien;
            alert('✅ Cập nhật sinh viên thành công!');
        } else {
            // Add
            if (database.sinhvien.find(sv => sv.ma === sinhvien.ma)) {
                alert('❌ Mã sinh viên đã tồn tại!');
                return;
            }
            database.sinhvien.push(sinhvien);
            alert('✅ Thêm sinh viên thành công!');
        }

        saveDatabase();
        renderSinhVienTable();
        populateSelects();
        resetForm('sinhvien');
    });

    // Sach Form
    document.getElementById('sach-form').addEventListener('submit', function(e) {
        e.preventDefault();
        const editId = document.getElementById('sach-edit-id').value;
        const sach = {
            ma: document.getElementById('sach-ma').value,
            ten: document.getElementById('sach-ten').value,
            tacgia: document.getElementById('sach-tacgia').value,
            nxb: document.getElementById('sach-nxb').value
        };

        if (editId !== '') {
            // Edit
            database.sach[editId] = sach;
            alert('✅ Cập nhật sách thành công!');
        } else {
            // Add
            if (database.sach.find(s => s.ma === sach.ma)) {
                alert('❌ Mã sách đã tồn tại!');
                return;
            }
            database.sach.push(sach);
            alert('✅ Thêm sách thành công!');
        }

        saveDatabase();
        renderSachTable();
        populateSelects();
        resetForm('sach');
    });

    // PhieuMuon Form
    document.getElementById('phieumuon-form').addEventListener('submit', function(e) {
        e.preventDefault();
        const editId = document.getElementById('pm-edit-id').value;
        const sachSelect = document.getElementById('pm-sach');
        const selectedSach = Array.from(sachSelect.selectedOptions).map(opt => opt.value);

        if (selectedSach.length === 0) {
            alert('❌ Vui lòng chọn ít nhất một sách!');
            return;
        }

        const phieumuon = {
            ma: document.getElementById('pm-ma').value,
            sinhvien: document.getElementById('pm-sinhvien').value,
            ngaymuon: document.getElementById('pm-ngaymuon').value,
            sach: selectedSach
        };

        if (editId !== '') {
            // Edit
            database.phieumuon[editId] = phieumuon;
            alert('✅ Cập nhật phiếu mượn thành công!');
        } else {
            // Add
            if (database.phieumuon.find(pm => pm.ma === phieumuon.ma)) {
                alert('❌ Mã phiếu mượn đã tồn tại!');
                return;
            }
            database.phieumuon.push(phieumuon);
            alert('✅ Thêm phiếu mượn thành công!');
        }

        saveDatabase();
        renderPhieuMuonTable();
        resetForm('phieumuon');
    });
}

// Edit Functions
function editSinhVien(index) {
    const sv = database.sinhvien[index];
    document.getElementById('sv-edit-id').value = index;
    document.getElementById('sv-ma').value = sv.ma;
    document.getElementById('sv-ma').readOnly = true;
    document.getElementById('sv-ten').value = sv.ten;
    document.getElementById('sv-khoa').value = sv.khoa;
    
    const submitBtn = document.querySelector('#sinhvien-form button[type="submit"]');
    submitBtn.textContent = '💾 Cập nhật';
    submitBtn.classList.remove('btn-add');
    submitBtn.classList.add('btn-edit');
}

function editSach(index) {
    const sach = database.sach[index];
    document.getElementById('sach-edit-id').value = index;
    document.getElementById('sach-ma').value = sach.ma;
    document.getElementById('sach-ma').readOnly = true;
    document.getElementById('sach-ten').value = sach.ten;
    document.getElementById('sach-tacgia').value = sach.tacgia;
    document.getElementById('sach-nxb').value = sach.nxb;
    
    const submitBtn = document.querySelector('#sach-form button[type="submit"]');
    submitBtn.textContent = '💾 Cập nhật';
    submitBtn.classList.remove('btn-add');
    submitBtn.classList.add('btn-edit');
}

function editPhieuMuon(index) {
    const pm = database.phieumuon[index];
    document.getElementById('pm-edit-id').value = index;
    document.getElementById('pm-ma').value = pm.ma;
    document.getElementById('pm-ma').readOnly = true;
    document.getElementById('pm-sinhvien').value = pm.sinhvien;
    document.getElementById('pm-ngaymuon').value = pm.ngaymuon;
    
    // Select multiple sach
    const sachSelect = document.getElementById('pm-sach');
    Array.from(sachSelect.options).forEach(opt => {
        opt.selected = pm.sach.includes(opt.value);
    });
    
    const submitBtn = document.querySelector('#phieumuon-form button[type="submit"]');
    submitBtn.textContent = '💾 Cập nhật';
    submitBtn.classList.remove('btn-add');
    submitBtn.classList.add('btn-edit');
}

// Delete Functions
function deleteSinhVien(index) {
    if (confirm('⚠️ Bạn có chắc muốn xóa sinh viên này?')) {
        const maSV = database.sinhvien[index].ma;
        
        // Check if student has any borrow records
        const hasRecords = database.phieumuon.some(pm => pm.sinhvien === maSV);
        if (hasRecords) {
            alert('❌ Không thể xóa! Sinh viên này có phiếu mượn.');
            return;
        }
        
        database.sinhvien.splice(index, 1);
        saveDatabase();
        renderSinhVienTable();
        populateSelects();
        alert('✅ Xóa sinh viên thành công!');
    }
}

function deleteSach(index) {
    if (confirm('⚠️ Bạn có chắc muốn xóa sách này?')) {
        const maSach = database.sach[index].ma;
        
        // Check if book is in any borrow records
        const hasRecords = database.phieumuon.some(pm => pm.sach.includes(maSach));
        if (hasRecords) {
            alert('❌ Không thể xóa! Sách này đang được mượn.');
            return;
        }
        
        database.sach.splice(index, 1);
        saveDatabase();
        renderSachTable();
        populateSelects();
        alert('✅ Xóa sách thành công!');
    }
}

function deletePhieuMuon(index) {
    if (confirm('⚠️ Bạn có chắc muốn xóa phiếu mượn này?')) {
        database.phieumuon.splice(index, 1);
        saveDatabase();
        renderPhieuMuonTable();
        alert('✅ Xóa phiếu mượn thành công!');
    }
}

// Reset Forms
function resetForm(formType) {
    if (formType === 'sinhvien') {
        document.getElementById('sinhvien-form').reset();
        document.getElementById('sv-edit-id').value = '';
        document.getElementById('sv-ma').readOnly = false;
        const submitBtn = document.querySelector('#sinhvien-form button[type="submit"]');
        submitBtn.textContent = '➕ Thêm';
        submitBtn.classList.add('btn-add');
        submitBtn.classList.remove('btn-edit');
    } else if (formType === 'sach') {
        document.getElementById('sach-form').reset();
        document.getElementById('sach-edit-id').value = '';
        document.getElementById('sach-ma').readOnly = false;
        const submitBtn = document.querySelector('#sach-form button[type="submit"]');
        submitBtn.textContent = '➕ Thêm';
        submitBtn.classList.add('btn-add');
        submitBtn.classList.remove('btn-edit');
    } else if (formType === 'phieumuon') {
        document.getElementById('phieumuon-form').reset();
        document.getElementById('pm-edit-id').value = '';
        document.getElementById('pm-ma').readOnly = false;
        const submitBtn = document.querySelector('#phieumuon-form button[type="submit"]');
        submitBtn.textContent = '➕ Thêm';
        submitBtn.classList.add('btn-add');
        submitBtn.classList.remove('btn-edit');
    }
}

// ============================================
// NORMALIZATION TABLES RENDERING
// ============================================

// Render UNF (Unnormalized Form)
function renderUNFTable() {
    const tbody = document.getElementById('unf-tbody');
    if (!tbody) return;
    tbody.innerHTML = '';
    
    database.phieumuon.forEach(pm => {
        const sv = database.sinhvien.find(s => s.ma === pm.sinhvien);
        const khoa = database.khoa.find(k => k.ma === sv?.khoa);
        
        // For UNF, we show all books in one row (comma separated)
        const sachList = pm.sach.map(maSach => {
            const sach = database.sach.find(s => s.ma === maSach);
            return sach ? sach.ten : maSach;
        }).join(', ');
        
        const sachMaList = pm.sach.join(', ');
        
        const tacgiaList = pm.sach.map(maSach => {
            const sach = database.sach.find(s => s.ma === maSach);
            const tacgia = database.tacgia.find(tg => tg.ma === sach?.tacgia);
            return tacgia ? tacgia.ten : '';
        }).join(', ');
        
        const nxbList = pm.sach.map(maSach => {
            const sach = database.sach.find(s => s.ma === maSach);
            const nxb = database.nxb.find(n => n.ma === sach?.nxb);
            return nxb ? nxb.ten : '';
        }).join(', ');
        
        const row = `
            <tr>
                <td>${pm.ma}</td>
                <td>${pm.ngaymuon}</td>
                <td>${sv ? sv.ma : pm.sinhvien}</td>
                <td>${sv ? sv.ten : ''}</td>
                <td>${khoa ? khoa.ten : ''}</td>
                <td>${sachMaList}</td>
                <td>${sachList}</td>
                <td>${tacgiaList}</td>
                <td>${nxbList}</td>
            </tr>
        `;
        tbody.innerHTML += row;
    });
}

// Render 1NF (First Normal Form)
function render1NFTable() {
    const tbody = document.getElementById('1nf-tbody');
    if (!tbody) return;
    tbody.innerHTML = '';
    
    database.phieumuon.forEach(pm => {
        const sv = database.sinhvien.find(s => s.ma === pm.sinhvien);
        const khoa = database.khoa.find(k => k.ma === sv?.khoa);
        
        // For 1NF, each book gets its own row
        pm.sach.forEach(maSach => {
            const sach = database.sach.find(s => s.ma === maSach);
            const tacgia = database.tacgia.find(tg => tg.ma === sach?.tacgia);
            const nxb = database.nxb.find(n => n.ma === sach?.nxb);
            
            const row = `
                <tr>
                    <td>${pm.ma}</td>
                    <td>${pm.ngaymuon}</td>
                    <td>${sv ? sv.ma : pm.sinhvien}</td>
                    <td>${sv ? sv.ten : ''}</td>
                    <td>${khoa ? khoa.ten : ''}</td>
                    <td>${maSach}</td>
                    <td>${sach ? sach.ten : ''}</td>
                    <td>${tacgia ? tacgia.ten : ''}</td>
                    <td>${nxb ? nxb.ten : ''}</td>
                </tr>
            `;
            tbody.innerHTML += row;
        });
    });
}

// Render 2NF Tables
function render2NFTables() {
    // PhieuMuon table
    const pmTbody = document.getElementById('2nf-phieumuon-tbody');
    if (pmTbody) {
        pmTbody.innerHTML = '';
        database.phieumuon.forEach(pm => {
            pmTbody.innerHTML += `<tr><td>${pm.ma}</td><td>${pm.ngaymuon}</td><td>${pm.sinhvien}</td></tr>`;
        });
    }
    
    // SinhVien table
    const svTbody = document.getElementById('2nf-sinhvien-tbody');
    if (svTbody) {
        svTbody.innerHTML = '';
        database.sinhvien.forEach(sv => {
            const khoa = database.khoa.find(k => k.ma === sv.khoa);
            svTbody.innerHTML += `<tr><td>${sv.ma}</td><td>${sv.ten}</td><td>${khoa ? khoa.ten : sv.khoa}</td></tr>`;
        });
    }
    
    // Sach table
    const sachTbody = document.getElementById('2nf-sach-tbody');
    if (sachTbody) {
        sachTbody.innerHTML = '';
        database.sach.forEach(sach => {
            const tacgia = database.tacgia.find(tg => tg.ma === sach.tacgia);
            const nxb = database.nxb.find(n => n.ma === sach.nxb);
            sachTbody.innerHTML += `<tr><td>${sach.ma}</td><td>${sach.ten}</td><td>${tacgia ? tacgia.ten : ''}</td><td>${nxb ? nxb.ten : ''}</td></tr>`;
        });
    }
    
    // ChiTietMuon table
    const ctmTbody = document.getElementById('2nf-chitietmuon-tbody');
    if (ctmTbody) {
        ctmTbody.innerHTML = '';
        database.phieumuon.forEach(pm => {
            pm.sach.forEach(maSach => {
                // Calculate return date (14 days after borrow)
                const borrowDate = new Date(pm.ngaymuon);
                borrowDate.setDate(borrowDate.getDate() + 14);
                const returnDate = borrowDate.toISOString().split('T')[0];
                
                ctmTbody.innerHTML += `<tr><td>${pm.ma}</td><td>${maSach}</td><td>${returnDate}</td></tr>`;
            });
        });
    }
}

// Render 3NF Tables
function render3NFTables() {
    // PhieuMuon table
    const pmTbody = document.getElementById('3nf-phieumuon-tbody');
    if (pmTbody) {
        pmTbody.innerHTML = '';
        database.phieumuon.forEach(pm => {
            pmTbody.innerHTML += `<tr><td>${pm.ma}</td><td>${pm.ngaymuon}</td><td>${pm.sinhvien}</td></tr>`;
        });
    }
    
    // SinhVien table
    const svTbody = document.getElementById('3nf-sinhvien-tbody');
    if (svTbody) {
        svTbody.innerHTML = '';
        database.sinhvien.forEach(sv => {
            svTbody.innerHTML += `<tr><td>${sv.ma}</td><td>${sv.ten}</td><td>${sv.khoa}</td></tr>`;
        });
    }
    
    // Khoa table
    const khoaTbody = document.getElementById('3nf-khoa-tbody');
    if (khoaTbody) {
        khoaTbody.innerHTML = '';
        database.khoa.forEach(khoa => {
            khoaTbody.innerHTML += `<tr><td>${khoa.ma}</td><td>${khoa.ten}</td></tr>`;
        });
    }
    
    // Sach table
    const sachTbody = document.getElementById('3nf-sach-tbody');
    if (sachTbody) {
        sachTbody.innerHTML = '';
        database.sach.forEach(sach => {
            sachTbody.innerHTML += `<tr><td>${sach.ma}</td><td>${sach.ten}</td><td>${sach.tacgia}</td><td>${sach.nxb}</td></tr>`;
        });
    }
    
    // TacGia table
    const tgTbody = document.getElementById('3nf-tacgia-tbody');
    if (tgTbody) {
        tgTbody.innerHTML = '';
        database.tacgia.forEach(tg => {
            tgTbody.innerHTML += `<tr><td>${tg.ma}</td><td>${tg.ten}</td></tr>`;
        });
    }
    
    // NXB table
    const nxbTbody = document.getElementById('3nf-nxb-tbody');
    if (nxbTbody) {
        nxbTbody.innerHTML = '';
        database.nxb.forEach(nxb => {
            nxbTbody.innerHTML += `<tr><td>${nxb.ma}</td><td>${nxb.ten}</td></tr>`;
        });
    }
    
    // ChiTietMuon table
    const ctmTbody = document.getElementById('3nf-chitietmuon-tbody');
    if (ctmTbody) {
        ctmTbody.innerHTML = '';
        database.phieumuon.forEach(pm => {
            pm.sach.forEach(maSach => {
                // Calculate return date (14 days after borrow)
                const borrowDate = new Date(pm.ngaymuon);
                borrowDate.setDate(borrowDate.getDate() + 14);
                const returnDate = borrowDate.toISOString().split('T')[0];
                
                ctmTbody.innerHTML += `<tr><td>${pm.ma}</td><td>${maSach}</td><td>${returnDate}</td></tr>`;
            });
        });
    }
}

// Main function to render all normalization tables
function renderNormalizationTables() {
    renderUNFTable();
    render1NFTable();
    render2NFTables();
    render3NFTables();
}
