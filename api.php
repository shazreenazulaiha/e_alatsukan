<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

// Database credentials (Boleh ditetapkan melalui Environment Variables di Rancher)
$host = getenv('DB_HOST') ?: "host.docker.internal";
$user = getenv('DB_USER') ?: "root";
$pass = getenv('DB_PASS') ?: "";
$dbname = getenv('DB_NAME') ?: "e_alatsukan";

// Create connection
$conn = new mysqli($host, $user, $pass, $dbname);

// Check connection
if ($conn->connect_error) {
    die(json_encode(["error" => "Connection failed: " . $conn->connect_error]));
}

// Get input data (JSON)
$data = json_decode(file_get_contents("php://input"), true);
$action = isset($_GET['action']) ? $_GET['action'] : (isset($data['action']) ? $data['action'] : '');

$response = [];

try {
    switch ($action) {
        
        // ==========================
        // USERS
        // ==========================
        case 'getUsers':
            $result = $conn->query("SELECT id, username, nama_penuh as name, peranan as role, avatar FROM pengguna ORDER BY tarikh_dicipta DESC");
            if (!$result) {
                $response = ["error" => "Query failed: " . $conn->error];
                break;
            }
            $users = [];
            while ($row = $result->fetch_assoc()) {
                // Add default status and email for compatibility with JS
                $row['status'] = 'Aktif'; 
                $row['email'] = $row['username'] . '@example.com';
                $users[] = $row;
            }
            $response = $users;
            break;
            
        case 'addUser':
            $password = isset($data['password']) && !empty($data['password']) ? $data['password'] : 'password';
            $stmt = $conn->prepare("INSERT INTO pengguna (username, password, nama_penuh, peranan) VALUES (?, ?, ?, ?)");
            $stmt->bind_param("ssss", $data['username'], $password, $data['name'], $data['role']);
            $stmt->execute();
            $response = ["success" => true, "id" => $conn->insert_id];
            break;
            
        case 'loginUser':
            if (!isset($data['username']) || !isset($data['password'])) {
                $response = ["success" => false, "error" => "ID Pengguna dan kata laluan diperlukan."];
                break;
            }
            $stmt = $conn->prepare("SELECT id, username, password, nama_penuh as name, peranan as role, avatar FROM pengguna WHERE username=?");
            $stmt->bind_param("s", $data['username']);
            $stmt->execute();
            $result = $stmt->get_result();
            if ($row = $result->fetch_assoc()) {
                if ($row['password'] === $data['password']) {
                    unset($row['password']);
                    $row['status'] = 'Aktif'; 
                    $row['email'] = $row['username'] . '@example.com';
                    $response = ["success" => true, "profile" => $row];
                } else {
                    $response = ["success" => false, "error" => "Kata laluan tidak sah."];
                }
            } else {
                $response = ["success" => false, "error" => "ID Pengguna tidak wujud atau belum didaftarkan."];
            }
            break;
            
        case 'updateUser':
            $stmt = $conn->prepare("UPDATE pengguna SET nama_penuh=?, peranan=?, username=? WHERE id=?");
            $stmt->bind_param("sssi", $data['name'], $data['role'], $data['username'], $data['id']);
            $stmt->execute();
            $response = ["success" => true];
            break;
            
        case 'deleteUser':
            $stmt = $conn->prepare("DELETE FROM pengguna WHERE id=?");
            $stmt->bind_param("i", $data['id']);
            $stmt->execute();
            $response = ["success" => true];
            break;

        // ==========================
        // INVENTORY
        // ==========================
        case 'getInventory':
            $result = $conn->query("SELECT id, nama_alatan as name, kategori as category, jumlah_stok as totalStock, stok_tersedia as available, lokasi as location, imej_url as image, status FROM inventori");
            if (!$result) {
                $response = ["error" => "Query failed: " . $conn->error];
                break;
            }
            $inventory = [];
            while ($row = $result->fetch_assoc()) {
                $inventory[] = $row;
            }
            $response = $inventory;
            break;

        case 'addInventory':
            $stmt = $conn->prepare("INSERT INTO inventori (id, nama_alatan, kategori, jumlah_stok, stok_tersedia, lokasi, imej_url, status) VALUES (?, ?, ?, ?, ?, ?, ?, 'Aktif')");
            if (!$stmt) {
                $response = ["error" => "SQL Prepare failed: " . $conn->error];
                break;
            }
            $image = isset($data['image']) && $data['image'] !== null ? $data['image'] : '';
            $stmt->bind_param("sssiiss", $data['id'], $data['name'], $data['category'], $data['totalStock'], $data['available'], $data['location'], $image);
            if ($stmt->execute()) {
                $response = ["success" => true];
            } else {
                $response = ["error" => "Execute failed: " . $stmt->error];
            }
            break;

        case 'updateInventory':
            $stmt = $conn->prepare("UPDATE inventori SET nama_alatan=?, kategori=?, jumlah_stok=?, stok_tersedia=?, lokasi=?, imej_url=? WHERE id=?");
            if (!$stmt) {
                $response = ["error" => "SQL Prepare failed: " . $conn->error];
                break;
            }
            $image = isset($data['image']) && $data['image'] !== null ? $data['image'] : '';
            $stmt->bind_param("ssiisss", $data['name'], $data['category'], $data['totalStock'], $data['available'], $data['location'], $image, $data['id']);
            if ($stmt->execute()) {
                $response = ["success" => true];
            } else {
                $response = ["error" => "Execute failed: " . $stmt->error];
            }
            break;

        case 'deleteInventory':
            $stmt = $conn->prepare("DELETE FROM inventori WHERE id=?");
            $stmt->bind_param("s", $data['id']);
            if ($stmt->execute()) {
                $response = ["success" => true];
            } else {
                $response = ["error" => "Execute failed: " . $stmt->error];
            }
            break;

        // ==========================
        // BOOKINGS
        // ==========================
        case 'getBookings':
            $result = $conn->query("
                SELECT t.id, t.pengguna_username as userId, p.nama_penuh as user,
                       i.nama_alatan as item, t.kuantiti,
                       t.tarikh_pinjam, t.tarikh_pulang,
                       t.tujuan, t.status, t.admin_pelulus as admin,
                       t.tarikh_mohon as timestamp
                FROM tempahan t
                LEFT JOIN pengguna p ON t.pengguna_username = p.username
                LEFT JOIN inventori i ON t.inventori_id = i.id
                ORDER BY t.tarikh_mohon DESC
            ");
            
            if (!$result) {
                $response = ["error" => "Query failed: " . $conn->error];
                break;
            }
            
            $bookings = [];
            while ($row = $result->fetch_assoc()) {
                if(!$row['user']) $row['user'] = $row['userId'];
                if(!$row['item']) $row['item'] = 'Alatan Sukan';
                $bookings[] = $row;
            }
            $response = $bookings;
            break;

        case 'addBooking':
            $id = 'BK' . rand(1000, 9999);
            // Support both direct itemid/kuantiti AND legacy items array payload
            $inventori_id = isset($data['itemId']) ? $data['itemId'] : (isset($data['items'][0]['id']) ? $data['items'][0]['id'] : 'INV-000');
            $kuantiti = isset($data['kuantiti']) ? $data['kuantiti'] : (isset($data['items'][0]['qty']) ? $data['items'][0]['qty'] : 1);
            
            $stmt = $conn->prepare("INSERT INTO tempahan (id, pengguna_username, inventori_id, kuantiti, tarikh_pinjam, tarikh_pulang, tujuan, status) VALUES (?, ?, ?, ?, ?, ?, ?, 'Pending')");
            $stmt->bind_param("sssisss", $id, $data['userId'], $inventori_id, $kuantiti, $data['date'], $data['returnDate'], $data['purpose']);
            if ($stmt->execute()) {
                // Deduct stock upon booking
                $stmtStock = $conn->prepare("UPDATE inventori SET stok_tersedia = stok_tersedia - ? WHERE id = ?");
                $stmtStock->bind_param("is", $kuantiti, $inventori_id);
                $stmtStock->execute();
                
                $response = ["success" => true, "id" => $id];
            } else {
                $response = ["error" => "Execute failed: " . $stmt->error];
            }
            break;

        case 'updateBookingStatus':
            // Get current booking to check status transition
            $q = $conn->prepare("SELECT status, inventori_id, kuantiti FROM tempahan WHERE id=?");
            $q->bind_param("s", $data['bookingId']);
            $q->execute();
            $currBooking = $q->get_result()->fetch_assoc();

            $stmt = $conn->prepare("UPDATE tempahan SET status=?, admin_pelulus=? WHERE id=?");
            $stmt->bind_param("sss", $data['newStatus'], $data['adminName'], $data['bookingId']);
            if ($stmt->execute()) {
                if ($currBooking) {
                    $oldStatus = $currBooking['status'];
                    $newStatus = $data['newStatus'];
                    $invId = $currBooking['inventori_id'];
                    $qty = $currBooking['kuantiti'];
                    
                    $heldStates = ['Pending', 'Approved'];
                    $freeStates = ['Returned', 'Rejected', 'Cancelled'];
                    
                    // If moving from a state holding stock to a state freeing stock
                    if (in_array($oldStatus, $heldStates) && in_array($newStatus, $freeStates)) {
                        $stmtStock = $conn->prepare("UPDATE inventori SET stok_tersedia = stok_tersedia + ? WHERE id = ?");
                        $stmtStock->bind_param("is", $qty, $invId);
                        $stmtStock->execute();
                    } 
                    // If moving from a free state back to holding stock
                    else if (in_array($oldStatus, $freeStates) && in_array($newStatus, $heldStates)) {
                        $stmtStock = $conn->prepare("UPDATE inventori SET stok_tersedia = stok_tersedia - ? WHERE id = ?");
                        $stmtStock->bind_param("is", $qty, $invId);
                        $stmtStock->execute();
                    }
                }
                $response = ["success" => true];
            } else {
                $response = ["error" => "Execute failed: " . $stmt->error];
            }
            break;

        case 'deleteBooking':
            // Get current booking status before delete
            $q = $conn->prepare("SELECT status, inventori_id, kuantiti FROM tempahan WHERE id=?");
            $q->bind_param("s", $data['bookingId']);
            $q->execute();
            $currBooking = $q->get_result()->fetch_assoc();

            $stmt = $conn->prepare("DELETE FROM tempahan WHERE id=?");
            $stmt->bind_param("s", $data['bookingId']);
            if ($stmt->execute()) {
                // If the booking was holding stock, restore it upon deletion
                if ($currBooking) {
                    $oldStatus = $currBooking['status'];
                    $heldStates = ['Pending', 'Approved'];
                    if (in_array($oldStatus, $heldStates)) {
                        $stmtStock = $conn->prepare("UPDATE inventori SET stok_tersedia = stok_tersedia + ? WHERE id = ?");
                        $stmtStock->bind_param("is", $currBooking['kuantiti'], $currBooking['inventori_id']);
                        $stmtStock->execute();
                    }
                }
                $response = ["success" => true];
            } else {
                $response = ["error" => "Execute failed: " . $stmt->error];
            }
            break;

        // ==========================
        // LOGS
        // ==========================
        case 'getActivityLogs':
            $result = $conn->query("SELECT id, tindakan as action, keterangan as `desc`, jenis_log as type, pelaku as user, masa as time FROM log_aktiviti ORDER BY masa DESC LIMIT 50");
            $logs = [];
            if ($result) {
                while ($row = $result->fetch_assoc()) {
                    $logs[] = $row;
                }
            }
            $response = $logs;
            break;

        case 'logActivity':
            $stmt = $conn->prepare("INSERT INTO log_aktiviti (tindakan, keterangan, jenis_log, pelaku) VALUES (?, ?, ?, ?)");
            $stmt->bind_param("ssss", $data['action'], $data['desc'], $data['type'], $data['user']);
            $stmt->execute();
            $response = ["success" => true];
            break;

        case 'getLoginHistory':
            $result = $conn->query("SELECT l.id, l.username as name, p.peranan as role, l.ip_address as ip, l.peranti as device, l.status, l.masa as time FROM log_masuk l LEFT JOIN pengguna p ON l.username = p.username ORDER BY l.masa DESC LIMIT 50");
            $history = [];
            if ($result) {
                while ($row = $result->fetch_assoc()) {
                    if(!$row['role']) $row['role'] = 'Tidak Diketahui';
                    $history[] = $row;
                }
            }
            $response = $history;
            break;

        case 'logLogin':
            $stmt = $conn->prepare("INSERT INTO log_masuk (username, ip_address, peranti, status) VALUES (?, '127.0.0.1', 'Chrome', ?)");
            $stmt->bind_param("ss", $data['name'], $data['status']);
            $stmt->execute();
            $response = ["success" => true];
            break;

        default:
            $response = ["error" => "Invalid action specified."];
            break;
    }
} catch (Exception $e) {
    $response = ["error" => $e->getMessage()];
}

echo json_encode($response);
$conn->close();
?>
